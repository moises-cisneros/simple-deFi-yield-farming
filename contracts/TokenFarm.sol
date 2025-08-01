// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

import "./DappToken.sol";
import "./LPToken.sol";

/**
 * @title Proportional Token Farm
 * @notice Una granja de staking donde las recompensas se distribuyen proporcionalmente al total stakeado.
 */
contract TokenFarm {
    //
    // Variables de estado
    //
    string public name = "Proportional Token Farm";
    address public owner;
    DAppToken public dappToken;
    LPToken public lpToken;

    // Bonus 4: Recompensas variables por bloque
    uint256 public rewardPerBlock = 1e18;
    uint256 public totalStakingBalance;

    // Bonus 5: Comisión de retiro
    uint256 public withdrawalFee = 100; // 1% (100 basis points out of 10000)
    uint256 public constant MAX_FEE = 1000; // Máximo 10%
    uint256 public collectedFees;
    address[] public stakers;

    // Bonus 2: Struct para información de usuario
    struct UserInfo {
        uint256 stakingBalance;
        uint256 checkpoint;
        uint256 pendingRewards;
        bool hasStaked;
        bool isStaking;
    }

    mapping(address => UserInfo) public userInfo;

    // Eventos
    event Deposit(address indexed user, uint256 amount);
    event Withdraw(address indexed user, uint256 amount);
    event RewardsClaimed(address indexed user, uint256 amount, uint256 fee);
    event RewardsDistributed();
    event RewardPerBlockUpdated(uint256 oldRate, uint256 newRate);
    event WithdrawalFeeUpdated(uint256 oldFee, uint256 newFee);
    event FeesWithdrawn(address indexed owner, uint256 amount);

    // Bonus 1: Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "TokenFarm: caller is not the owner");
        _;
    }

    modifier onlyStaker() {
        require(
            userInfo[msg.sender].isStaking,
            "TokenFarm: caller is not staking"
        );
        _;
    }

    // Constructor
    constructor(DAppToken _dappToken, LPToken _lpToken) {
        dappToken = _dappToken;
        lpToken = _lpToken;
        owner = msg.sender;
    }

    /**
     * @notice Deposita tokens LP para staking.
     * @param _amount Cantidad de tokens LP a depositar.
     */
    function deposit(uint256 _amount) external {
        require(_amount > 0, "TokenFarm: amount must be greater than 0");

        // Transferir tokens LP del usuario a este contrato
        lpToken.transferFrom(msg.sender, address(this), _amount);

        UserInfo storage user = userInfo[msg.sender];

        // Actualizar recompensas antes de cambiar el balance
        distributeRewards(msg.sender);

        // Actualizar el balance de staking del usuario
        user.stakingBalance += _amount;
        totalStakingBalance += _amount;

        // Si es la primera vez que hace staking
        if (!user.hasStaked) {
            stakers.push(msg.sender);
            user.hasStaked = true;
        }

        user.isStaking = true;

        // Inicializar checkpoint si está vacío
        if (user.checkpoint == 0) {
            user.checkpoint = block.number;
        }

        emit Deposit(msg.sender, _amount);
    }

    /**
     * @notice Retira todos los tokens LP en staking.
     */
    function withdraw() external onlyStaker {
        UserInfo storage user = userInfo[msg.sender];
        uint256 balance = user.stakingBalance;

        require(balance > 0, "TokenFarm: staking balance is 0");

        // Calcular recompensas pendientes antes de retirar
        distributeRewards(msg.sender);

        // Actualizar balances
        user.stakingBalance = 0;
        totalStakingBalance -= balance;
        user.isStaking = false;

        // Transferir tokens LP de vuelta al usuario
        lpToken.transfer(msg.sender, balance);

        emit Withdraw(msg.sender, balance);
    }

    /**
     * @notice Reclama recompensas pendientes.
     */
    function claimRewards() external {
        UserInfo storage user = userInfo[msg.sender];

        // Actualizar recompensas pendientes
        if (user.isStaking) {
            distributeRewards(msg.sender);
        }

        uint256 pendingAmount = user.pendingRewards;
        require(pendingAmount > 0, "TokenFarm: no pending rewards");

        // Calcular comisión
        uint256 fee = (pendingAmount * withdrawalFee) / 10000;
        uint256 netReward = pendingAmount - fee;

        // Actualizar estado
        user.pendingRewards = 0;
        collectedFees += fee;

        // Transferir recompensas netas al usuario
        dappToken.mint(msg.sender, netReward);

        emit RewardsClaimed(msg.sender, netReward, fee);
    }

    /**
     * @notice Distribuye recompensas a todos los usuarios en staking.
     */
    function distributeRewardsAll() public onlyOwner {
        for (uint256 i = 0; i < stakers.length; i++) {
            address staker = stakers[i];
            if (userInfo[staker].isStaking) {
                distributeRewards(staker);
            }
        }
        emit RewardsDistributed();
    }

    /**
     * @notice Calcula y distribuye las recompensas proporcionalmente al staking total.
     */
    function distributeRewards(address beneficiary) private {
        UserInfo storage user = userInfo[beneficiary];
        uint256 lastCheckpoint = user.checkpoint;

        if (block.number <= lastCheckpoint || totalStakingBalance == 0) {
            return;
        }

        uint256 blocksPassed = block.number - lastCheckpoint;
        uint256 userStakingBalance = user.stakingBalance;

        if (userStakingBalance > 0) {
            // Calcular la proporción del usuario
            uint256 userShare = (userStakingBalance * 1e18) /
                totalStakingBalance;

            // Calcular recompensas proporcionales
            uint256 reward = (rewardPerBlock * blocksPassed * userShare) / 1e18;

            // Actualizar recompensas pendientes
            user.pendingRewards += reward;
        }

        // Actualizar checkpoint
        user.checkpoint = block.number;
    }

    // Bonus 4: Función para cambiar la recompensa por bloque
    function setRewardPerBlock(uint256 _rewardPerBlock) external onlyOwner {
        require(
            _rewardPerBlock > 0,
            "TokenFarm: reward per block must be greater than 0"
        );

        // Actualizar recompensas de todos antes del cambio
        distributeRewardsAll();

        uint256 oldRate = rewardPerBlock;
        rewardPerBlock = _rewardPerBlock;

        emit RewardPerBlockUpdated(oldRate, _rewardPerBlock);
    }

    // Bonus 5: Función para cambiar la comisión de retiro
    function setWithdrawalFee(uint256 _withdrawalFee) external onlyOwner {
        require(_withdrawalFee <= MAX_FEE, "TokenFarm: fee too high");

        uint256 oldFee = withdrawalFee;
        withdrawalFee = _withdrawalFee;

        emit WithdrawalFeeUpdated(oldFee, _withdrawalFee);
    }

    // Bonus 5: Función para que el owner retire las comisiones
    function withdrawFees() external onlyOwner {
        uint256 fees = collectedFees;
        require(fees > 0, "TokenFarm: no fees to withdraw");

        collectedFees = 0;
        dappToken.mint(owner, fees);

        emit FeesWithdrawn(owner, fees);
    }

    // Funciones de vista
    function getUserInfo(
        address _user
    )
        external
        view
        returns (
            uint256 stakingBalance,
            uint256 checkpoint,
            uint256 pendingRewards,
            bool hasStaked,
            bool isStaking
        )
    {
        UserInfo memory user = userInfo[_user];
        return (
            user.stakingBalance,
            user.checkpoint,
            user.pendingRewards,
            user.hasStaked,
            user.isStaking
        );
    }

    function getStakersCount() external view returns (uint256) {
        return stakers.length;
    }

    function calculatePendingRewards(
        address _user
    ) external view returns (uint256) {
        UserInfo memory user = userInfo[_user];

        if (
            block.number <= user.checkpoint ||
            totalStakingBalance == 0 ||
            user.stakingBalance == 0
        ) {
            return user.pendingRewards;
        }

        uint256 blocksPassed = block.number - user.checkpoint;
        uint256 userShare = (user.stakingBalance * 1e18) / totalStakingBalance;
        uint256 newReward = (rewardPerBlock * blocksPassed * userShare) / 1e18;

        return user.pendingRewards + newReward;
    }
}
