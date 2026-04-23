// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract SmartGrid {
    struct User {
        bool isRegistered;
        string role; // "Consumer" or "Prosumer"
        uint256 energyBalance; // Excess energy in kWh
        uint256 tokenBalance; // Balance in tokens for trading
    }

    struct TradeOrder {
        uint256 id;
        address seller;
        uint256 amountKwh;
        uint256 pricePerKwh;
        bool isActive;
    }

    mapping(address => User) public users;
    
    uint256 public nextOrderId;
    mapping(uint256 => TradeOrder) public tradeOrders;

    address public admin;

    event UserRegistered(address indexed userAddress, string role);
    event TradeExecuted(uint256 indexed orderId, address indexed buyer, address indexed seller, uint256 amountKwh, uint256 totalCost);
    event TradeOrderCreated(uint256 indexed orderId, address indexed seller, uint256 amountKwh, uint256 pricePerKwh);
    event OrderCancelled(uint256 indexed orderId, address indexed seller);
    event TokensDeposited(address indexed user, uint256 amount);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function registerUser(address _userAddress, string memory _role) public onlyAdmin {
        require(!users[_userAddress].isRegistered, "User already registered");
        users[_userAddress] = User({
            isRegistered: true,
            role: _role,
            energyBalance: 0,
            tokenBalance: 0
        });
        emit UserRegistered(_userAddress, _role);
    }

    function depositTokens(uint256 _amount) public {
        require(users[msg.sender].isRegistered, "User not registered");
        users[msg.sender].tokenBalance += _amount;
        emit TokensDeposited(msg.sender, _amount);
    }

    function addEnergyToSell(uint256 _amount) public {
        require(users[msg.sender].isRegistered, "User not registered");
        require(keccak256(abi.encodePacked(users[msg.sender].role)) == keccak256(abi.encodePacked("Prosumer")), "Only Prosumer can sell");
        
        users[msg.sender].energyBalance += _amount;
    }

    function createTradeOrder(uint256 _amountKwh, uint256 _pricePerKwh) public {
        require(users[msg.sender].isRegistered, "User not registered");
        require(users[msg.sender].energyBalance >= _amountKwh, "Insufficient energy balance to sell");

        // Deduct energy from seller
        users[msg.sender].energyBalance -= _amountKwh;

        tradeOrders[nextOrderId] = TradeOrder({
            id: nextOrderId,
            seller: msg.sender,
            amountKwh: _amountKwh,
            pricePerKwh: _pricePerKwh,
            isActive: true
        });

        emit TradeOrderCreated(nextOrderId, msg.sender, _amountKwh, _pricePerKwh);
        nextOrderId++;
    }

    function cancelTradeOrder(uint256 _orderId) public {
        TradeOrder storage order = tradeOrders[_orderId];
        require(order.isActive, "Order is not active");
        require(order.seller == msg.sender, "Only seller can cancel");

        order.isActive = false;
        users[msg.sender].energyBalance += order.amountKwh;

        emit OrderCancelled(_orderId, msg.sender);
    }

    function buyEnergy(uint256 _orderId) public {
        TradeOrder storage order = tradeOrders[_orderId];
        require(order.isActive, "Order is not active");
        require(users[msg.sender].isRegistered, "User not registered");
        require(msg.sender != order.seller, "Cannot buy from yourself");

        uint256 totalCost = order.amountKwh * order.pricePerKwh;
        require(users[msg.sender].tokenBalance >= totalCost, "Insufficient tokens");

        // 1. Effects
        order.isActive = false;
        
        // 2. Interactions
        users[msg.sender].tokenBalance -= totalCost;
        users[order.seller].tokenBalance += totalCost;
        users[msg.sender].energyBalance += order.amountKwh;

        emit TradeExecuted(_orderId, msg.sender, order.seller, order.amountKwh, totalCost);
    }
}
