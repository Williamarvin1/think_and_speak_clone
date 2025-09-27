import { useCallback, useState } from 'react';
import { PrimaryApi } from '~/api/api';
import { callApi } from '../utils';
import store from '~/redux/store';
import { userAction } from '~/redux/user/userSlice';

type tokenResponse = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};

const refreshTokenTokenAndSetToStore = async () => {
  try {
    const result = await PrimaryApi.post<tokenResponse>(
      `/seechange-api/api/user`,
      {
        config: {
          baseURL: process.env.NEXT_PUBLIC_NEXT_PUBLIC_API_BASE_URL,
          headers: {
            grant_type: 'refresh_token',
            refresh_token: store.getState().user.tokenExchange?.refreshToken, // require active fetch from store for chained call
          },
        },
      },
    );
    if (result) {
      const data = {
        refreshToken: result.refreshToken,
        scope: "",
        accessToken: result.accessToken,
        tokenType: "",
        expiresIn: result.expiresIn
      }
      store.dispatch(userAction.setExchangeToken(data));
    }
    return result;
  } catch (err) {
    console.error('refresh token err', err);
  }
};

export const useCallGetRefreshToken = () => {
  const [isLoading, setIsLoading] = useState(false);

  const callGetRefreshToken = useCallback(
    async () =>
      await callApi(refreshTokenTokenAndSetToStore, setIsLoading),
    [],
  );

  return { callGetRefreshToken, isLoading };
};