import Translate from '~/components/Translate';
import { toastError } from '~/utils/toast';
import { ApiError } from '../api-error';
import { ListFullRequest, ListRequest } from './type';

export const toLimitOffset = (page: number, pageSize: number) => {
  return {
    limit: pageSize,
    offset: (page - 1) * pageSize,
  };
};

export const toListRequest = (paginationRequest: ListRequest) => {
  let requestParam: { [key: string]: string | number } = {};
  const { page, pageSize, sortBy, orderBy, keyword } =
    paginationRequest as ListFullRequest;
  if (orderBy && sortBy) {
    requestParam.sortBy = `${orderBy === 'desc' ? '-' : ''}${sortBy}`;
  }
  if (keyword) {
    requestParam.filterBy = keyword;
  }
  if (page && pageSize) {
    requestParam = {
      ...requestParam,
      ...toLimitOffset(page, pageSize),
    };
  }
  return requestParam;
};

// if in the future the parameters of this function increase, change parameter to object
/**
 *
 * @param core call api logic
 * @param setIsLoading setIsLoading useState hooks
 * @param customErrorHandler return true when error is handled
 * @returns T
 */
export async function callApi<T = any>(
  core: () => Promise<T>,
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>,
  customErrorHandler?: (err: ApiError) => boolean | void,
) {
  setIsLoading(true);
  try {
    return await core();
  } catch (err) {
    console.error(err);
    // by the implementation in api -> plainApi
    // error is caught and throw again with ApiError
    // the type is most likely to be ApiError thrown unless there are something wrong in the code of plainApi/ApiError
    const apiError = err as unknown as ApiError;
    const isHandled = customErrorHandler?.(apiError);
    // fallback handle for unknown cases
    if (!isHandled) {
      toastError(<Translate tKey="common:apiError.unknown" />);
    }
  } finally {
    setIsLoading(false);
  }
}
