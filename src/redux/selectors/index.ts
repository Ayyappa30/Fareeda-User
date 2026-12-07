import { store } from '../store';

export function getAuthStates() {
  try {
    return store.getState().auth;
  } catch (error) {
    console.log('Error getting auth states:', error);
  }
}
