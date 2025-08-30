/** @format */

import { expect } from 'chai'
import { network } from 'hardhat'

const { ethers } = await network.connect()

describe('RedPack', function () {
  let redPacket: any
  let owner: any
  let addr1: any
  let addr2: any
  let addr3: any
  let addrs: any[]

  beforeEach(async function () {
    // 获取签名者
    ;[owner, addr1, addr2, addr3, ...addrs] = await ethers.getSigners()

    // 部署合约
    const RedPacketFactory = await ethers.getContractFactory('RedPacket')
    redPacket = await RedPacketFactory.deploy()
    await redPacket.waitForDeployment()
  })

  describe('创建红包', function () {
    it('应该创建等额红包', async function () {
      const totalAmount = ethers.parseEther('1.0')
      const count = 5

      await expect(
        redPacket
          .connect(owner)
          .createPacket(count, true, { value: totalAmount })
      )
        .to.emit(redPacket, 'PacketCreated')
        .withArgs(1, owner.address, totalAmount, count, true)

      // 验证红包信息
      const packet = await redPacket.packets(1)
      expect(packet.creator).to.equal(owner.address)
      expect(packet.totalAmount).to.equal(totalAmount)
      expect(packet.remainingAmount).to.equal(totalAmount)
      expect(packet.perAmount).to.equal(totalAmount / BigInt(count))
    })

    it('创建随机红包', async function () {
      const count = 3
      const totalAmount = ethers.parseEther('1.0')

      await expect(
        redPacket
          .connect(addr1)
          .createPacket(count, false, { value: totalAmount })
      )
        .to.emit(redPacket, 'PacketCreated')
        .withArgs(1, addr1.address, totalAmount, count, false)

      const packet = await redPacket.packets(1)
      expect(packet.creator).to.equal(addr1.address)
      expect(packet.isEqual).to.be.false
      expect(packet.perAmount).to.equal(0)
    })

    it('红包个数为0，应该拒绝', async function () {
      const money = ethers.parseEther('2.0')
      await expect(
        redPacket.connect(owner).createPacket(0, true, { value: money })
      ).to.be.revertedWith('红包个数必须大于0')
    })

    it('应该拒绝红包总金额小于等于红包个数', async function () {
      const money = 5
      await expect(
        redPacket.connect(owner).createPacket(5, true, { value: money })
      ).to.be.revertedWith('红包总金额必须大于红包个数, 每个红包至少1 wei')
    })

    it('验证红包地址', async function () {
      const totalAmount = ethers.parseEther('2.0')

      await redPacket
        .connect(owner)
        .createPacket(3, true, { value: totalAmount })
      let packet = await redPacket.packets(1)
      expect(packet.count).to.equal(3)

      await redPacket
        .connect(addr1)
        .createPacket(4, true, { value: totalAmount })
      packet = await redPacket.packets(2)
      expect(packet.count).equal(4)
    })
  })

  describe('抢红包', function () {
    beforeEach(async function () {
      const totalAmount = ethers.parseEther('1.0')
      const count = 3
      await redPacket
        .connect(owner)
        .createPacket(count, false, { value: totalAmount })
    })

    it('应该成功抢到随机金额红包', async function () {
      const initialBlance = await ethers.provider.getBalance(addr1)

      const tx = await redPacket.connect(addr1).grabPacket(1)
      const receipt = await tx.wait()
      const gasUsed = BigInt(receipt.gasUsed * receipt.gasPrice)

      const finalBalnce = await ethers.provider.getBalance(addr1.address)

      expect(finalBalnce - initialBlance + gasUsed).to.be.greaterThan(0)

      expect(await redPacket.isGrabbed(1, addr1.address)).to.be.true

      const packet = await redPacket.packets(1)
      expect(packet.count).to.equal(2)
      expect(packet.remainingAmount).to.be.lessThan(packet.totalAmount)
    })

    it('应该成功抢到等额红包', async function () {
      const totalAmount = ethers.parseEther('1.0')
      const count = 4
      await redPacket
        .connect(owner)
        .createPacket(count, true, { value: totalAmount })

      const expectedPerAmount = totalAmount / BigInt(count)
      const initialBlance = await ethers.provider.getBalance(addr1.address)
      const tx = await redPacket.connect(addr1).grabPacket(2)
      const receipt = await tx.wait()
      const gasUsed = BigInt(receipt.gasUsed * receipt.gasPrice)

      const finalBalnce = await ethers.provider.getBalance(addr1.address)

      // 验证金额
      expect(finalBalnce - initialBlance + gasUsed).to.equal(expectedPerAmount)
    })

    it('应该在抢最后一个红包时获得所有剩余金额', async function () {
      await redPacket.connect(addr1).grabPacket(1)
      await redPacket.connect(addr2).grabPacket(1)

      let packet = await redPacket.packets(1)
      const remainingAmount = packet.remainingAmount

      const initialBlance = await ethers.provider.getBalance(addr3.address)
      const tx = await redPacket.connect(addr3).grabPacket(1)
      const receipt = await tx.wait()

      const gasUsed = BigInt(receipt.gasUsed * receipt.gasPrice)
      const finalBalnce = await ethers.provider.getBalance(addr3.address)

      expect(finalBalnce - initialBlance + gasUsed).to.equal(remainingAmount)

      packet = await redPacket.packets(1)
      expect(packet.count).to.equal(0)
      expect(packet.remainingAmount).to.equal(0)
    })

    it('应该拒绝重复抢同一个红包', async function () {
      await redPacket.connect(addr1).grabPacket(1)

      await expect(redPacket.connect(addr1).grabPacket(1)).to.be.revertedWith(
        '你已经抢过这个红包了'
      )
    })

    it('应该拒绝抢不存在的红包', async function () {
      await expect(redPacket.connect(addr1).grabPacket(99)).to.be.revertedWith(
        '红包不存在或已被抢完'
      )
    })

    it('应该拒绝已经分完的红包', async function () {
      await redPacket.connect(addr1).grabPacket(1)
      await redPacket.connect(addr2).grabPacket(1)
      await redPacket.connect(addr3).grabPacket(1)

      await expect(
        redPacket.connect(addrs[0]).grabPacket(1)
      ).to.be.revertedWith('红包不存在或已被抢完')
    })

    it('触发PacketGrabbed事件', async function () {
      await expect(redPacket.connect(addr1).grabPacket(1)).to.emit(
        redPacket,
        'PacketGrabbed'
      )
    })
  })

  describe('随机红包金额测试', function () {
    it('不同用户抢红包应该得到不同的随机数', async function () {
      const totalAmount = ethers.parseEther('10.0')
      const count = 10
      await redPacket
        .connect(owner)
        .createPacket(count, false, { value: totalAmount })

      const amounts: string[] = []
      const signers = [addr1, addr2, addr3, ...addrs.slice(0, 7)]

      for (let i = 0; i < signers.length; i++) {
        const initialBlance = await ethers.provider.getBalance(signers[i])
        const tx = await redPacket.connect(signers[i]).grabPacket(1)
        const receipt = await tx.wait()

        const gasUsed = BigInt(receipt.gasUsed * receipt.gasPrice)
        const finalBalance = await ethers.provider.getBalance(
          signers[i].address
        )
        const amount = finalBalance - initialBlance + gasUsed
        amounts.push(amount.toString())

        // 测试环境强行挖矿
        await ethers.provider.send('evm_mine', [])
      }

      // 验证金额是不是随机的
      const uniqueAmounts = [...new Set(amounts)]
      expect(uniqueAmounts.length).to.be.greaterThan(1)
    })
  })

  // describe('安全性测试', function () {
  //   it('应该防止重入攻击', async function () {
  //     // 需要另外一个合约来做测试
  //   })
  // })
})
