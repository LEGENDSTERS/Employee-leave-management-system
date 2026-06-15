export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

export const setUser = (user) => localStorage.setItem('user', JSON.stringify(user));

export const clearUser = () => localStorage.removeItem('user');

export const isAdmin    = () => getUser()?.role === 'admin';
export const isEmployee = () => getUser()?.role === 'employee';
