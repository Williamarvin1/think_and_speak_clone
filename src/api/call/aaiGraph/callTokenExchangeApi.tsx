import { useCallback, useState } from 'react';
import { PrimaryApi } from '../../api';
import { callApi } from '../utils';
import { useAppDispatch } from '~/hooks/use-redux';
import { userAction } from '~/redux/user/userSlice';
import store, { AppState } from '~/redux/store';
import { toastError } from '~/utils/toast';
import Translate from '~/components/Translate';

export type tokenExchangeAuthorizeRequest = {
  token: string;
};
export type tokenExchangeAuthorizeResponse = {
  code: string;
};

export const useCallTokenExchangeAuthorize = () => {
  const [isLoading, setIsLoading] = useState(false);

  const callTokenExchangeAuthorize = useCallback(
    async (request: tokenExchangeAuthorizeRequest) =>
      await callApi(async () => {
        const result = await PrimaryApi.get<tokenExchangeAuthorizeResponse>(
          `/api/oauth/authorize`,
          {
            param: {
              ResponseType: 'code',
              ClientId: process.env.NEXT_PUBLIC_TOKEN_EXCHANGE_CLIENT_ID,
              Scope: process.env.NEXT_PUBLIC_TOKEN_EXCHANGE_SCOPE,
              RedirectUri: `${process.env.NEXT_PUBLIC_TOKEN_EXCHANGE_REDIRECT_URI}`, //no use but required
            },
            config: {
              baseURL: process.env.NEXT_PUBLIC_TOKEN_EXCHANGE_URL,
              headers: {
                authorization: `Bearer ${request.token}`,
                grant_type: 'code',
              },
            },
          },
        );
        return result;
      }, setIsLoading),
    [],
  );

  return { callTokenExchangeAuthorize, isLoading };
};

export type tokenExchangeAuthorizationCodeRequest = {
  token: string;
  code: string;
};
export type tokenExchangeResponse = {
  refreshToken: string;
  scope: string;
  accessToken: string;
  tokenType: string;
  expiresIn: number;
};

export const useCallTokenExchangeAuthorizationCode = () => {
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useAppDispatch();

  const callTokenExchangeAuthorizationCode = useCallback(
    async (request: tokenExchangeAuthorizationCodeRequest) =>
      await callApi(async () => {
        const result = await PrimaryApi.post<tokenExchangeResponse>(
          `/api/oauth/token`,
          {
            config: {
              baseURL: process.env.NEXT_PUBLIC_TOKEN_EXCHANGE_URL,
              headers: {
                authorization: `Bearer ${request.token}`,
                grant_type: 'code',
                client_id: process.env.NEXT_PUBLIC_TOKEN_EXCHANGE_CLIENT_ID,
                code: request.code,
              },
            },
          },
        );
        if (result) {
          dispatch(userAction.setExchangeToken(result));
        }
        return result;
      }, setIsLoading),
    [dispatch],
  );

  return { callTokenExchangeAuthorizationCode, isLoading };
};

export type tokenExchangeRefreshTokenRequest = {};

export const refreshTokenExchangeTokenAndSetToStore = async () => {
  try {
    const result = await PrimaryApi.post<tokenExchangeResponse>(
      `/api/oauth/token`,
      {
        config: {
          baseURL: process.env.NEXT_PUBLIC_TOKEN_EXCHANGE_URL,
          headers: {
            grant_type: 'refresh_token',
            client_id: process.env.NEXT_PUBLIC_TOKEN_EXCHANGE_CLIENT_ID,
            refresh_token: store.getState().user.tokenExchange?.refreshToken, // require active fetch from store for chained call
          },
        },
      },
    );
    if (result) {
      store.dispatch(userAction.setExchangeToken(result));
    }
    return result;
  } catch (err) {
    console.error('refresh token err', err);
    store.dispatch(userAction.logout());
  }
};

export const useCallTokenExchangeRefreshToken = () => {
  const [isLoading, setIsLoading] = useState(false);

  const callTokenExchangeRefreshToken = useCallback(
    async (request: tokenExchangeRefreshTokenRequest) =>
      await callApi(refreshTokenExchangeTokenAndSetToStore, setIsLoading),
    [],
  );

  return { callTokenExchangeRefreshToken, isLoading };
};

export const useCallTokenExchangeDelete = () => {
  const [isLoading, setIsLoading] = useState(false);

  const callTokenExchangeDelete = useCallback(
    async () =>
      await callApi(
        async () => {
          await PrimaryApi.delete<null>(`/api/oauth/token`, {
            config: {
              baseURL: process.env.NEXT_PUBLIC_TOKEN_EXCHANGE_URL,
              headers: {
                grant_type: 'code',
                client_id: process.env.NEXT_PUBLIC_TOKEN_EXCHANGE_CLIENT_ID,
                refresh_token:
                  store.getState().user.tokenExchange?.refreshToken, // require active fetch from store for chained call
              },
              customConfig: {
                disableDefaultErrorHandling: true,
              },
            },
          });
        },
        setIsLoading,
        () => true, // ignore default fallback error handling
      ),
    [],
  );

  return { callTokenExchangeDelete, isLoading };
};

export type tokenExchangeAuthorizationSecretRequest = {
  token: string;
};

export const useCallTokenExchangeAuthorizationFours = () => {
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useAppDispatch();

  const callTokenExchangeAuthorizationFours = useCallback(
    async (request: tokenExchangeAuthorizationSecretRequest) =>
      await callApi(
        async () => {
          const result = await PrimaryApi.post<tokenExchangeResponse>(
            `/api/oauth/token`,
            {
              config: {
                baseURL: process.env.NEXT_PUBLIC_TOKEN_EXCHANGE_URL,
                headers: {
                  authorization: `Bearer ${request.token}`,
                  grant_type: 'client_credential',
                  client_id: process.env.NEXT_PUBLIC_TOKEN_EXCHANGE_CLIENT_ID,
                  client_secret: process.env.NEXT_PUBLIC_TOKEN_EXCHANGE_SECRET,
                  authentication_callback:
                    process.env.NEXT_PUBLIC_FOURS_AUTHENTICATION_CALLBACK,
                },
                customConfig: {
                  disableDefaultErrorHandling: true,
                },
              },
            },
          );
          if (result) {
            dispatch(userAction.setExchangeToken(result));
          }
          return result;
        },
        setIsLoading,
        (err) => {
          toastError(<Translate tKey="failToValidateUser" />);
          return true;
        },
      ),
    [dispatch],
  );

  return { callTokenExchangeAuthorizationFours, isLoading };
};

export const callTokenExchangeApi = {
  useCallTokenExchangeAuthorize,
  useCallTokenExchangeAuthorizationCode,
  useCallTokenExchangeRefreshToken,
  useCallTokenExchangeDelete,
  useCallTokenExchangeAuthorizationFours,
};
