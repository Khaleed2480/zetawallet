import { useAsync } from "./useAsync";
import { useWallet } from "./useWallet";
import { getNotifications } from "@/services/chain/notifications";

export const useNotifications = () => {
  const { address, network } = useWallet();
  return useAsync(() => (address ? getNotifications(network, address) : Promise.resolve([])), [address, network], true);
};