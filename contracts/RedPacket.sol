// SPDX-License-Identifier: SEE LICENSE IN LICENSE
pragma solidity ^0.8.0;

contract RedPacket {

  uint256 private _packetIds = 1;

  bool private locked;
  modifier nonReentrant(){
    require(!locked, "No re-entrancy");
    locked = true;
    _;
    locked = false;
  }

  struct Packet {
    address creator; // 发红包的人
    uint256 totalAmount; // 总金额
    uint256 remainingAmount; // 剩余金额
    uint256 count;  // 红包个数
    bool isEqual;   // 是否等额
    uint256 perAmount; // 等额红包的金额
    uint256 nonce;  // 随机数
  }

  // 红包ID对应的红包信息
  mapping(uint256 => Packet)  public packets;

  // packetId => (address => isGrabbed)
  mapping(uint256 => mapping (address => bool)) public isGrabbed;

  // 创建红包,红包id-谁创建的-多少钱-多少个-是否等额
  event PacketCreated(uint256 id, address indexed creator, uint256 totalAmount, uint256 count, bool isEqual);

  // 抢红包，红包id-谁抢的-抢了多少钱-红包是否抢完了
  event PacketGrabbed(uint256 id, address indexed taker, uint256 amount, bool isFinished);

  // 创建红包
  function createPacket(uint256 count, bool _isEqual) external payable returns (uint256 id) {
    require(count > 0, unicode"红包个数必须大于0");
    require(msg.value > count, unicode"红包总金额必须大于红包个数, 每个红包至少1 wei");
    
    id = _packetIds++;
    packets[id] = Packet({
      creator: msg.sender,
      totalAmount: msg.value,
      remainingAmount: msg.value,
      count: count,
      isEqual: _isEqual,
      perAmount: _isEqual ? (msg.value / count) : 0,
      nonce: 0
    });

    // 触发事件
    emit PacketCreated(id, msg.sender, msg.value, count, _isEqual);
  }

  function grabPacket(uint256 id) external nonReentrant {
    // 创建对storage 数据的引用
    Packet storage packet = packets[id];
    require(packet.count > 0, unicode"红包不存在或已被抢完");
    require(packet.remainingAmount > 0, unicode"红包金额不足");
    require(!isGrabbed[id][msg.sender], unicode"你已经抢过这个红包了");
    
    uint256 amount;
    if (packet.count == 1) {
      // 最后一个红包
      amount = packet.remainingAmount;
    } else{
      if(packet.isEqual) {
        amount = packet.perAmount;
      } else {
        // 随机金额，不能是真正的随机数，必须保证所有节点执行合约的时候结果一致
        uint256 maxAmount = (packet.remainingAmount / packet.count) * 2;
        uint256 random = uint256(keccak256(abi.encodePacked(
          block.timestamp,
          msg.sender,
          packet.nonce))) % maxAmount;
        amount = random == 0 ? 1 : random; // 至少1 wei
        if (amount > packet.remainingAmount) {
          amount = packet.remainingAmount;
        }
        packet.nonce++;
      }
    }

    // 更新红包信息
    packet.remainingAmount -= amount;
    packet.count--;
    isGrabbed[id][msg.sender] = true;

    // 转账
    // 元祖结构，返回值有两个，第一个是bool类型，表示调用是否成功，第二个是bytes类型，表示返回的数据
    (bool success, ) = payable(msg.sender).call{value: amount}("");
    // 转账失败则回滚
    require(success, unicode"转账失败");
    
    // 触发事件
    emit PacketGrabbed(id, msg.sender, amount, packet.count == 0);
  }


}