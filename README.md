# RedPacket Smart Contract

一个基于以太坊的智能红包合约，支持创建和抢夺红包功能。

## 功能特性

- **创建红包**：用户可以创建指定数量的红包，支持等额和随机金额两种模式
- **抢红包**：其他用户可以抢夺红包中的ETH
- **防重入攻击**：实现了重入保护机制
- **公平随机**：使用区块哈希和时间戳生成伪随机数

## 技术栈

- Solidity ^0.8.28
- Hardhat v3
- TypeScript
- Ethers.js v6

## 项目结构

```
├── contracts/
│   └── RedPacket.sol          # 主合约文件
├── scripts/
│   └── deploy.ts              # 部署脚本
├── ignition/
│   └── modules/
│       └── RedPacket.ts       # Ignition部署模块
├── test/                      # 测试文件
├── hardhat.config.ts         # Hardhat配置
├── package.json
└── README.md
```

## 安装依赖

```bash
npm install
```

## 环境配置

复制环境变量模板并填入实际值：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
# Sepolia 网络 RPC URL
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/your-api-key

# 部署账户的私钥
SEPOLIA_PRIVATE_KEY=your-private-key-here

# Etherscan API密钥（用于合约验证）
ETHERSCAN_API_KEY=your-etherscan-api-key
```

## 合约功能

### 创建红包

```solidity
function createPacket(uint256 count, bool _isEqual) external payable returns (uint256 id)
```

- `count`: 红包数量
- `_isEqual`: 是否为等额红包
- `msg.value`: 红包总金额

### 抢红包

```solidity
function grabPacket(uint256 id) external nonReentrant
```

- `id`: 红包ID

## 部署命令

### 本地测试网

```bash
# 启动本地节点
npm run dev

# 部署到本地网络
npm run deploy-dev
```

### Sepolia测试网

```bash
# 编译合约
npm run compile

# 部署到Sepolia
npm run deploy-sepolia
# 或使用Ignition部署
npm run deploy-sepolia-ignition
```

### 合约验证

部署成功后，使用以下命令验证合约：

```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

## 测试

```bash
npm test
```

## 合约地址

### Sepolia 测试网

- 合约地址: `0x7652A1639446Fc7457D34dA3d255A9C561a4A364`
- 区块浏览器: [查看合约](https://sepolia.etherscan.io/address/0x7652A1639446Fc7457D34dA3d255A9C561a4A364)

## 使用示例

### 创建等额红包

```javascript
// 创建5个等额红包，总金额0.1 ETH
await redPacket.createPacket(5, true, { value: ethers.parseEther("0.1") });
```

### 创建随机红包

```javascript
// 创建3个随机金额红包，总金额0.05 ETH
await redPacket.createPacket(3, false, { value: ethers.parseEther("0.05") });
```

### 抢红包

```javascript
// 抢夺ID为1的红包
await redPacket.grabPacket(1);
```

## 安全特性

1. **重入保护**：使用自定义的`nonReentrant`修饰符防止重入攻击
2. **输入验证**：对所有用户输入进行严格验证
3. **余额检查**：确保合约有足够的余额进行转账
4. **一人一次**：每个地址只能抢夺同一个红包一次

## 开发注意事项

- 使用Hardhat v3最新语法
- 合约使用Solidity 0.8.28版本
- 测试网部署需要测试ETH
- 验证合约需要配置Etherscan API密钥

## License

MIT License
