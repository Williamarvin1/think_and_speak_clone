import { AppState } from '../store';

const getMicrosoftUser = (state: AppState) => state.user?.microsoftUser;

const getTokenExchange = (state: AppState) => state.user?.tokenExchange;

const getUserType = (state: AppState) => state.user?.userType;

export const userSelector = {
  getMicrosoftUser,
  getTokenExchange,
  getUserType,
};
