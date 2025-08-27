import { google } from 'googleapis';
import path from 'path';

// Path to your downloaded service account JSON key
const KEYFILEPATH = path.join(process.cwd(), 'C:\\Users\\madih\\OneDrive\\Desktop\\Weic Time Tracking\\TeacherPay\\group8-rva-cares-38cf5b7fd67a.json');

// The scopes required by the Google Sheets API
const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

export const auth = new google.auth.GoogleAuth({
  keyFile: KEYFILEPATH,
  scopes: SCOPES,
});

export async function getSheetsClient() {
  const authClient = await auth.getClient();
  return google.sheets({ version: 'v4', auth: authClient });
}
