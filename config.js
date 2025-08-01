require('dotenv').config();

const TOKEN = process.env.SMARTTHINGS_TOKEN;
const DEVICE_IDS = process.env.DEVICE_IDS.split(',');

module.exports = {
  TOKEN,
  DEVICE_IDS
};
