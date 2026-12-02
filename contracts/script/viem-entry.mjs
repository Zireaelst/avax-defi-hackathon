// Entry for the vendored browser bundle (dex/vendor/viem.js). Rebuild with: npm run vendor
export {
  createPublicClient, createWalletClient, http, custom, fallback, defineChain,
  parseAbi, parseAbiParameters, encodeFunctionData, encodeAbiParameters, decodeFunctionResult,
  keccak256, formatUnits, parseUnits, getAddress, isAddress, zeroAddress, maxUint256,
  BaseError, ContractFunctionRevertedError, UserRejectedRequestError,
} from "viem";
