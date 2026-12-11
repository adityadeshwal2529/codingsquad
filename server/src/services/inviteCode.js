import { customAlphabet } from "nanoid";
import { INVITE_ALPHABET, INVITE_LENGTH } from "../config/constants.js";

const generate = customAlphabet(INVITE_ALPHABET, INVITE_LENGTH);
const FORMAT = new RegExp(`^[${INVITE_ALPHABET}]{${INVITE_LENGTH}}$`);

export const generateInviteCode = () => generate();
export const normalizeCode = (code) => String(code || "").trim().toUpperCase();
export const isValidCodeFormat = (code) => FORMAT.test(code);
