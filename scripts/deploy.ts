/** @format */

import { network } from 'hardhat'

const { ethers } = await network.connect()

async function main() {
  console.log('开始部署 RedPacket 合约到 Sepolia 网络...')

  // 获取部署账户
  const [deployer] = await ethers.getSigners()
  console.log('部署账户:', deployer.address)

  // 检查账户余额
  const balance = await ethers.provider.getBalance(deployer.address)
  console.log('账户余额:', ethers.formatEther(balance), 'ETH')

  if (balance === 0n) {
    throw new Error('部署账户余额为0，请先充值 Sepolia ETH')
  }

  // 部署合约
  console.log('正在部署合约...')
  const RedPacket = await ethers.getContractFactory('RedPacket')
  const redPacket = await RedPacket.deploy()

  await redPacket.waitForDeployment()

  const contractAddress = await redPacket.getAddress()
  console.log('RedPacket 合约已成功部署到:', contractAddress)

  // 验证合约部署
  console.log('验证合约部署...')
  const code = await ethers.provider.getCode(contractAddress)
  if (code === '0x') {
    throw new Error('合约部署失败')
  }

  console.log('✅ 部署成功!')
  console.log(`合约地址: ${contractAddress}`)
  console.log(
    `Sepolia 浏览器: https://sepolia.etherscan.io/address/${contractAddress}`
  )

  // 保存部署信息
  const deploymentInfo = {
    network: 'sepolia',
    contractAddress: contractAddress,
    deployer: deployer.address,
    deploymentTime: new Date().toISOString(),
    txHash: redPacket.deploymentTransaction()?.hash
  }

  console.log('\n部署信息:')
  console.log(JSON.stringify(deploymentInfo, null, 2))
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('部署失败:', error)
    process.exit(1)
  })
