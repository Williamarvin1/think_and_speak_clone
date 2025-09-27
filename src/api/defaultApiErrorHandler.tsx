import Translate from '~/components/Translate';
import store from '~/redux/store';
import { toastError } from '~/utils/toast';
import { CustomAxiosRequestConfig } from './api';
import { isApiError } from './api-error';
import { ApiProblem } from './api-problem';

export function defaultApiErrorHandler(
  error: any,
  customConfig?: CustomAxiosRequestConfig,
) {
  if (customConfig?.disableDefaultErrorHandling) throw error;
  const disableKindList = customConfig?.disableKind ?? [];

  if (!isApiError(error) && disableKindList.includes('unknown')) {
    toastError(<Translate tKey="common:apiError.unknown" />, {
      toastId: 'unknwon',
    });
    return;
  }

  switch (error.kind as ApiProblem['kind']) {
    case 'timeout':
      if (disableKindList.includes('timeout')) {
        break;
      } else {
        toastError(<Translate tKey="common:apiError.timeout" />, {
          toastId: 'timeout',
        });
        return;
      }
    case 'cannot-connect':
      if (disableKindList.includes('cannot-connect')) {
        break;
      } else {
        toastError(<Translate tKey="common:apiError.cannot-connect" />, {
          toastId: 'cannot-connect',
        });
        return;
      }
    case 'server':
      if (disableKindList.includes('server')) {
        break;
      } else {
        toastError(<Translate tKey="common:apiError.server" />, {
          toastId: 'server',
        });
        return;
      }
    case 'unauthorized':
      if (disableKindList.includes('unauthorized')) {
        break;
      } else {
        toastError(<Translate tKey="common:apiError.unauthorized" />, {
          toastId: 'unauthorized',
        });
        return;
      }
    case 'unknown':
      if (disableKindList.includes('unknown')) {
        break;
      } else {
        toastError(<Translate tKey="common:apiError.unknown" />, {
          toastId: 'unknown',
        });
        return;
      }
  }
  // remember to throw error for fallback catch
  throw error;
}
