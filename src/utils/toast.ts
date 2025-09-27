import React from 'react';
import { toast, ToastOptions } from 'react-toastify';

export const DEFAULT_TOAST_DURATION = 5000;

export const DEFAULT_TOAST_OPTION: ToastOptions = {
  position: 'bottom-right',
  autoClose: DEFAULT_TOAST_DURATION,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
  theme: 'light',
};

const commonToast = (
  method: Function,
  msg: React.ReactNode,
  options?: ToastOptions,
) => {
  if (options?.toastId) {
    if (toast.isActive(options?.toastId)) {
      toast.update(options?.toastId, { autoClose: DEFAULT_TOAST_DURATION });
    }
  }
  method(msg, {
    ...DEFAULT_TOAST_OPTION,
    ...options,
    ...(options?.toastId
      ? {
          delay: 10, // a 10ms delay is added to make sure the toastId is registered when call at the same time
        }
      : {}),
  });
};

export const toastSuccess = (msg: React.ReactNode, options?: ToastOptions) => {
  commonToast(toast.success, msg, options);
};

export const toastError = (msg: React.ReactNode, options?: ToastOptions) => {
  commonToast(toast.error, msg, options);
};
