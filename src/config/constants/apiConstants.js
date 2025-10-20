export const BASE_URL = `https://api.quizmuiz.com`;

//AUth
export const REGISTER_USER = `v1/user/sign-in`;
export const OTP_VERIFY = `v1/user/otp-verify`;
export const AUTO_SIGNIN = `v1/auth/auto-sign-in`;
// export const GET_ACCESS_TOKEN = `/get-access-token`;

export const GET_ALL_CATEGORY = `v1/categories`;
export const GET_ALL_PACKAGE = `v1/packages`;
export const GET_QUESTION = `v1/question`;

export const GET_QUIZ = `v1/quiz`;

export const GET_PROFILE = `v1/user`;
export const UPDATE_PROFILE = `v1/user/profile`;

export const UNSUBSCRIBE = `v1/user/unsubscribe`;
export const PAYMENT = `v1/payment/acquire-charge-url`;
export const PAYMENT_CHANNEL = `v1/payment/channels`;
export const CALLBACK_NOTIFICATION = `v1/payment/notification`;

export const FILE_UPLOAD = `v1/file/upload`;

// Tpay
export const GET_TPAY_JS_SOURCE = "v1/tpay/source-url";
export const GET_TPAY_JS_PLANS = "v1/tpay/plans";
export const GET_TPAY_JS_OPERATORS = "v1/tpay/operators";
export const GET_TPAY_DIGEST = "v1/tpay/digest";
export const CREATE_TPAY_SUBSCRIPTION = "v1/tpay/subscriptions";
export const SUBSCRIPTION_CONTRACTS_VERIFICATION =
    "v1/tpay/subscriptions/contracts";

export const SUBSCRIPTION_CONTRACTS_RESEND_PIN = "/v1/tpay/subscriptions/contracts";