import { useCallback, useState } from 'react';
import { PrimaryApi } from '~/api/api';
import { ApiResponse } from '../type'
import { callApi } from '../utils';
import { useAppDispatch } from '~/hooks/use-redux';
import { userAction } from '~/redux/user/userSlice';

export type UserAuthenticateType = {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
};

export type getUserAuthenticateTypeResponse = ApiResponse<UserAuthenticateType>

export const useCallAuthenticateUser = () => {

  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<getUserAuthenticateTypeResponse | null>(null);

  const dispatch = useAppDispatch();
  const callAuthenticateUser = useCallback(
    async (email: string, dateCreated: string) =>
      await callApi(async () => {
        const result = await PrimaryApi.post<getUserAuthenticateTypeResponse>(
          `/seechange-api/api/authenticate`,
          {
            type: 'application/json',
            body: {
              UserEmail: email,
              UserCreatedDate: dateCreated
            }
          }
        );
        
        setData(result??null);

        if (result?.data != null) {
          dispatch(userAction.setExchangeToken({
            refreshToken: result.data.refreshToken,
            scope: "",
            accessToken: result.data.accessToken,
            tokenType: "",
            expiresIn: result.data.expiresIn
          }));
        }
        
        return [result?.data ?? null, result?.statusCode ?? null];
      }, setIsLoading),
        
    [],
  );
  return { callAuthenticateUser, isLoading, data }
};