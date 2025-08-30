# RedPacket 合约部署指南

## 部署前准备

### 1. 环境变量配置
复制 `.env.example` 文件为 `.env`：
```bash
cp .env.example .env
```

然后编辑 `.env` 文件，填入以下信息：
- `SEPOLIA_RPC_URL`: Sepolia 网络的 RPC URL（可从 Alchemy、Infura 等获取）
- `SEPOLIA_PRIVATE_KEY`: 部署账户的私钥（需要有 Sepolia ETH）

### 2. 获取 Sepolia ETH
- 访问 [Sepolia Faucet](https://sepoliafaucet.com/) 获取测试 ETH
- 或使用 [Alchemy Faucet](https://sepoliafaucet.com/)

### 3. 编译合约
```bash
npm run compile
```

## 部署合约

### 方式一：使用自定义脚本部署
```bash
npm run deploy-sepolia
```

### 方式二：使用 Hardhat Ignition 部署
```bash
npm run deploy-sepolia-ignition
```

## 部署后验证

部署完成后，脚本会输出：
- 合约地址
- 部署账户地址
- Etherscan 链接
- 部署信息的 JSON 格式

## 与合约交互

部署成功后，你可以：

1. 在 Etherscan 上查看合约：https://sepolia.etherscan.io/address/[YOUR_CONTRACT_ADDRESS]
2. 使用 Hardhat console 与合约交互：
   ```bash
   npx hardhat console --network sepolia
   ```

## 安全提醒

- ⚠️ 永远不要提交 `.env` 文件到版本控制
- ⚠️ 使用单独的账户进行部署，不要使用主账户
- ⚠️ 在主网部署前，确保在测试网充分测试