/** @format */

import { buildModule } from '@nomicfoundation/hardhat-ignition/modules'

export default buildModule('RedPacketModule', (m) => {
  const counter = m.contract('RedPacket')

  return { counter }
})
