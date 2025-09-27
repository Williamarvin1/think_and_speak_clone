import Image from 'next/image';
import styles from './ModalControlButton.module.scss';

interface ModalControlButtonProps {
  OpenModal?: () => void;
  icon?: JSX.Element;
  text?: string;
}

const ModalControlButton: React.FC<ModalControlButtonProps> = ({
  OpenModal,
  icon,
  text,
}) => {
  return (
    <button className={styles.modalControlButton} onClick={OpenModal}>
      {icon && icon}
      {text && <span>{text}</span>}
    </button>
  );
};

export default ModalControlButton;
