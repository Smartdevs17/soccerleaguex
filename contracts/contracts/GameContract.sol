// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

// Interface for GameToken to access mintReward
interface IGameToken {
	function mintReward(address to, uint256 amount) external;
}

/**
 * @title GameContract
 * @notice Main game contract for joining matches and claiming rewards
 * @dev Handles match participation and reward distribution
 */
contract GameContract is Ownable {
	using SafeERC20 for IERC20;

	IERC20 public gameToken;
	IGameToken public gameTokenContract;

	// Match structure
	struct Match {
		uint256 matchId;
		uint256 entryFee;
		address[] participants;
		mapping(address => bool) hasJoined;
		mapping(address => bool) hasClaimed;
		bool exists;
	}

	mapping(uint256 => Match) public matches;
	uint256[] public matchIds;

	event MatchJoined(uint256 indexed matchId, address indexed player, uint256 entryFee);
	event RewardClaimed(uint256 indexed matchId, address indexed player, uint256 reward);

	constructor(address _gameToken, address initialOwner) Ownable(initialOwner) {
		gameToken = IERC20(_gameToken);
		gameTokenContract = IGameToken(_gameToken);
		// Set this contract as the authorized minter in GameToken
		// Note: This requires the deployer to call setGameContract on GameToken after deployment
	}

	/**
	 * @notice Join a match by paying entry fee
	 * @param matchId The ID of the match to join
	 * @param entryFee The entry fee amount in game tokens
	 */
	function joinMatch(uint256 matchId, uint256 entryFee) external {
		require(entryFee > 0, "Entry fee must be greater than 0");
		require(!matches[matchId].hasJoined[msg.sender], "Already joined this match");

		// Initialize match if it doesn't exist
		if (!matches[matchId].exists) {
			matches[matchId].matchId = matchId;
			matches[matchId].entryFee = entryFee;
			matches[matchId].exists = true;
			matchIds.push(matchId);
		}

		// Transfer entry fee from user to contract
		gameToken.safeTransferFrom(msg.sender, address(this), entryFee);

		// Record participation
		matches[matchId].participants.push(msg.sender);
		matches[matchId].hasJoined[msg.sender] = true;

		emit MatchJoined(matchId, msg.sender, entryFee);
	}

	/**
	 * @notice Claim reward for participating in a match
	 * @param matchId The ID of the match to claim reward for
	 */
	function claimReward(uint256 matchId) external {
		require(matches[matchId].exists, "Match does not exist");
		require(matches[matchId].hasJoined[msg.sender], "Not a participant");
		require(!matches[matchId].hasClaimed[msg.sender], "Reward already claimed");

		// Mark as claimed
		matches[matchId].hasClaimed[msg.sender] = true;

		// Calculate reward (for MVP: fixed reward of 100 tokens)
		uint256 reward = 100 * 10**18; // 100 tokens with 18 decimals

		// Mint reward tokens to user
		gameTokenContract.mintReward(msg.sender, reward);

		emit RewardClaimed(matchId, msg.sender, reward);
	}

	/**
	 * @notice Get match participants
	 * @param matchId The ID of the match
	 * @return Array of participant addresses
	 */
	function getMatchParticipants(uint256 matchId) external view returns (address[] memory) {
		require(matches[matchId].exists, "Match does not exist");
		return matches[matchId].participants;
	}

	/**
	 * @notice Check if user has joined a match
	 * @param matchId The ID of the match
	 * @param user The user address
	 * @return True if user has joined
	 */
	function hasJoinedMatch(uint256 matchId, address user) external view returns (bool) {
		return matches[matchId].hasJoined[user];
	}

	/**
	 * @notice Check if user has claimed reward for a match
	 * @param matchId The ID of the match
	 * @param user The user address
	 * @return True if user has claimed
	 */
	function hasClaimedReward(uint256 matchId, address user) external view returns (bool) {
		return matches[matchId].hasClaimed[user];
	}

	/**
	 * @notice Get all match IDs
	 * @return Array of all match IDs
	 */
	function getAllMatchIds() external view returns (uint256[] memory) {
		return matchIds;
	}
}

