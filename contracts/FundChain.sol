// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title FundChain - milestone-based crowdfunding where backers vote to release funds
/// @notice Money is locked in the contract. The creator can only withdraw a milestone
///         amount after backers holding >50% of the raised ETH approve it.
///         If the goal is not met by the deadline, every backer can take a refund.
contract FundChain {
    struct Campaign {
        address payable creator;
        string title;
        string description;
        uint256 goal;      // target amount in wei
        uint256 deadline;  // unix timestamp when funding closes
        uint256 raised;    // total ever contributed (wei)
        uint256 released;  // total paid out to creator (wei)
    }

    struct Request {
        string description;     // what the money will be spent on
        uint256 amount;         // wei requested
        uint256 approvalWeight; // sum of contributions of backers who approved
        bool executed;
    }

    Campaign[] public campaigns;
    mapping(uint256 => mapping(address => uint256)) public contributions;
    mapping(uint256 => Request[]) private requests;
    mapping(uint256 => mapping(uint256 => mapping(address => bool))) public hasApproved;

    bool private locked;

    event CampaignCreated(uint256 indexed id, address indexed creator, string title, uint256 goal, uint256 deadline);
    event Contributed(uint256 indexed id, address indexed backer, uint256 amount);
    event Refunded(uint256 indexed id, address indexed backer, uint256 amount);
    event RequestCreated(uint256 indexed id, uint256 indexed requestId, string description, uint256 amount);
    event RequestApproved(uint256 indexed id, uint256 indexed requestId, address indexed backer, uint256 weight);
    event RequestFinalized(uint256 indexed id, uint256 indexed requestId, uint256 amount);

    modifier exists(uint256 id) {
        require(id < campaigns.length, "No such campaign");
        _;
    }

    modifier onlyCreator(uint256 id) {
        require(msg.sender == campaigns[id].creator, "Only the creator can do this");
        _;
    }

    modifier nonReentrant() {
        require(!locked, "Reentrant call");
        locked = true;
        _;
        locked = false;
    }

    // ---------------------------------------------------------------- campaigns

    /// @param durationMinutes minutes (not days) so you can demo the full flow in a lab session
    function createCampaign(
        string calldata title,
        string calldata description,
        uint256 goal,
        uint256 durationMinutes
    ) external returns (uint256 id) {
        require(bytes(title).length > 0, "Title required");
        require(goal > 0, "Goal must be > 0");
        require(durationMinutes > 0, "Duration must be > 0");

        id = campaigns.length;
        uint256 deadline = block.timestamp + durationMinutes * 1 minutes;
        campaigns.push(Campaign(payable(msg.sender), title, description, goal, deadline, 0, 0));
        emit CampaignCreated(id, msg.sender, title, goal, deadline);
    }

    function contribute(uint256 id) external payable exists(id) {
        Campaign storage c = campaigns[id];
        require(block.timestamp < c.deadline, "Funding period is over");
        require(msg.value > 0, "Send some ETH");

        c.raised += msg.value;
        contributions[id][msg.sender] += msg.value;
        emit Contributed(id, msg.sender, msg.value);
    }

    /// @notice Backers get their money back if the goal was missed
    function refund(uint256 id) external exists(id) nonReentrant {
        Campaign storage c = campaigns[id];
        require(block.timestamp >= c.deadline, "Campaign still running");
        require(c.raised < c.goal, "Goal was reached, no refunds");

        uint256 amount = contributions[id][msg.sender];
        require(amount > 0, "Nothing to refund");

        // checks-effects-interactions: zero the balance before sending ETH
        contributions[id][msg.sender] = 0;
        (bool ok, ) = payable(msg.sender).call{value: amount}("");
        require(ok, "Refund transfer failed");
        emit Refunded(id, msg.sender, amount);
    }

    // ---------------------------------------------------------------- spending requests

    function createRequest(uint256 id, string calldata description, uint256 amount)
        external
        exists(id)
        onlyCreator(id)
    {
        Campaign storage c = campaigns[id];
        // only after funding closes, so contribution weights can no longer change
        require(block.timestamp >= c.deadline, "Wait until funding closes");
        require(c.raised >= c.goal, "Goal not reached");
        require(amount > 0 && amount <= c.raised - c.released, "Invalid amount");

        requests[id].push(Request(description, amount, 0, false));
        emit RequestCreated(id, requests[id].length - 1, description, amount);
    }

    /// @notice A backer's vote counts in proportion to how much they contributed
    function approveRequest(uint256 id, uint256 requestId) external exists(id) {
        require(requestId < requests[id].length, "No such request");
        Request storage r = requests[id][requestId];
        uint256 weight = contributions[id][msg.sender];

        require(weight > 0, "Only backers can vote");
        require(!r.executed, "Already executed");
        require(!hasApproved[id][requestId][msg.sender], "Already approved");

        hasApproved[id][requestId][msg.sender] = true;
        r.approvalWeight += weight;
        emit RequestApproved(id, requestId, msg.sender, weight);
    }

    /// @notice Pays the creator once backers holding >50% of the raised ETH approved
    function finalizeRequest(uint256 id, uint256 requestId)
        external
        exists(id)
        onlyCreator(id)
        nonReentrant
    {
        require(requestId < requests[id].length, "No such request");
        Campaign storage c = campaigns[id];
        Request storage r = requests[id][requestId];

        require(!r.executed, "Already executed");
        require(r.approvalWeight * 2 > c.raised, "Needs >50% approval");
        require(r.amount <= c.raised - c.released, "Not enough funds left");

        r.executed = true;
        c.released += r.amount;
        (bool ok, ) = c.creator.call{value: r.amount}("");
        require(ok, "Payout failed");
        emit RequestFinalized(id, requestId, r.amount);
    }

    // ---------------------------------------------------------------- views

    function campaignCount() external view returns (uint256) {
        return campaigns.length;
    }

    function getRequests(uint256 id) external view exists(id) returns (Request[] memory) {
        return requests[id];
    }
}
