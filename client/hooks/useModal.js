import { useUiStore } from "../store";

export function useModal() {
  const { modal, modalProps, openModal, closeModal } = useUiStore();

  const isOpen = (modalName) => modal === modalName;

  return { modal, modalProps, openModal, closeModal, isOpen };
}