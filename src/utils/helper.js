import { setCookie, getCookie, deleteCookie } from "cookies-next";
import { useLocale } from "next-intl";

// Function to validate phone number
export const validatePhoneNumber = (phoneNumber) => {
  const regex = /^(01[3-9]\d{8}|8801[3-9]\d{8})$/;
  return regex.test(phoneNumber);
};

// Function to parse the expiresIn value (e.g., "7d" to milliseconds)
const parseExpiresIn = (expiresIn) => {
  if (!expiresIn) return 0;

  const unit = expiresIn.slice(-1); // Get the last character (e.g., "d" for days)
  const value = parseInt(expiresIn.slice(0, -1), 10); // Get the numeric value (e.g., 7)

  switch (unit) {
    case "d": // Days
      return value * 24 * 60 * 60 * 1000; // Convert days to milliseconds
    case "h": // Hours
      return value * 60 * 60 * 1000; // Convert hours to milliseconds
    case "m": // Minutes
      return value * 60 * 1000; // Convert minutes to milliseconds
    case "s": // Seconds
      return value * 1000; // Convert seconds to milliseconds
    default:
      return 0; // Invalid unit
  }
};

// Function to set access token in cookies with expiration timestamp
export const setAccessToken = (token, refreshToken, expiresIn, req, res) => {
  const currentTime = Date.now();

  // Set the cookies for access token, refresh token, expiration time, and token set time
  setCookie("accessToken", token, {
    req,
    res,
    maxAge: 7 * 24 * 60 * 60, // Expires in 7 days (in seconds)
    path: "/",
    secure: process.env.NODE_ENV === "production", // Only secure in production
    sameSite: "lax", // Use "lax" for better compatibility
  });
  setCookie("refreshToken", refreshToken, {
    req,
    res,
    maxAge: 7 * 24 * 60 * 60, // Expires in 7 days
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
  setCookie("expiresIn", expiresIn, {
    req,
    res,
    maxAge: 7 * 24 * 60 * 60, // Expires in 7 days
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
  setCookie("tokenSetTime", currentTime, {
    req,
    res,
    maxAge: 7 * 24 * 60 * 60, // Expires in 7 days
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
};

// Function to get the access token from cookies and check if it's expired
export const getAccessToken = (req, res) => {
  const token = getCookie("accessToken", { req, res });
  const tokenSetTime = getCookie("tokenSetTime", { req, res });
  const expiresIn = getCookie("expiresIn", { req, res });

  if (token && tokenSetTime && expiresIn) {
    const tokenAge = Date.now() - parseInt(tokenSetTime, 10);
    const tokenExpirationTime = parseExpiresIn(expiresIn);

    // Check if the token is expired
    if (tokenAge > tokenExpirationTime) {
      removeAccessToken(req, res);
      return null;
    }

    return token;
  }

  return null;
};

// Function to remove access token and related data from cookies
export const removeAccessToken = (req, res) => {
  deleteCookie("accessToken", { req, res, path: "/" });
  deleteCookie("tokenSetTime", { req, res, path: "/" });
  deleteCookie("refreshToken", { req, res, path: "/" });
  deleteCookie("expiresIn", { req, res, path: "/" });
  deleteCookie("categoryId", { req, res, path: "/" });
  deleteCookie("subcategoryId", { req, res, path: "/" });
  deleteCookie("quizId", { req, res, path: "/" });
  deleteCookie("userData", { req, res, path: "/" });
  console.log("Access token removed from cookies after expiration.");
};

// Function to store redirect URL for after login
export const storeRedirectUrl = (url, req, res) => {
  setCookie("redirectAfterLogin", url, {
    req,
    res,
    maxAge: 7 * 24 * 60 * 60,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
};

// Function to get and clear redirect URL
export const getAndClearRedirectUrl = (req, res) => {
  const redirectUrl = getCookie("redirectAfterLogin", { req, res });
  if (redirectUrl) {
    deleteCookie("redirectAfterLogin", { req, res, path: "/" });
    return redirectUrl;
  }
  return null;
};

// Convenience function to handle redirect after login
export const handleRedirectAfterLogin = (router, fallbackUrl = "/") => {
  const redirectUrl = getCookie("redirectAfterLogin");
  if (redirectUrl) {
    deleteCookie("redirectAfterLogin", { path: "/" });
    router.push(redirectUrl);
  } else {
    router.push(fallbackUrl);
  }
};

// Function to set user data in cookies
export const setUserData = (userData, req, res) => {
  setCookie("userData", JSON.stringify(userData), {
    req,
    res,
    maxAge: 7 * 24 * 60 * 60, // Expires in 7 days
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
};

// Function to get user data from cookies
export const getUserData = () => {
  const userDataString = getCookie("userData", { path: "/" });

  if (userDataString) {
    try {
      const parsedData = JSON.parse(decodeURIComponent(userDataString));
      // Check if the parsed data is an empty array and return null instead
      if (Array.isArray(parsedData) && parsedData.length === 0) {
        return null;
      }
      return parsedData;
    } catch (error) {
      return null;
    }
  }
  return null;
};

// Function to check if user has valid subscription
export const isUserSubscriptionValid = () => {
  const userData = getUserData();
  
  if (!userData?.subscription?.validTill) {
    return false;
  }
  
  const currentDate = new Date();
  const validTillDate = new Date(userData.subscription.validTill);
  
  return validTillDate > currentDate; 
};

// Function to check both token validity and user subscription validity
export const isUserFullyValid = () => {
  const token = getAccessToken();
  
  if (!token) {
    return false;
  }
  
  return isUserSubscriptionValid();
};

export const formatDateToCustomString = (isoDateString) => {
  const date = new Date(isoDateString);

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 => 12

  const formattedTime = `${String(hours).padStart(2, '0')}:${minutes}:${seconds} ${ampm}`;
  const formattedDate = `${day}/${month}/${year}`;

  return `${formattedDate} ${formattedTime}`;
}

export const useLocalizedNumberFormatter = () => {
  const locale = useLocale();
  return new Intl.NumberFormat(
    locale === "ar" ? "ar-EG-u-nu-arab" : locale
  );
};