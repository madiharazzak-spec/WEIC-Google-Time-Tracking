import { getSheetsClient } from './googleSheetsClient';

const SPREADSHEET_ID = '1yCFAcnjjrsowxu-lCZOaw44vo5_AfOx68037hxIwfL4'; // Replace with your Google Sheet ID
const SHEET_NAME = 'Sheet1'; // Replace with your sheet tab name

// Append a new time entry row
export async function appendTimeEntry(rowData: any[]) {
  const sheets = await getSheetsClient();

  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A1`,
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: [rowData],
      },
    });
  } catch (error) {
    console.error('Error appending time entry to Google Sheets:', error);
    throw error;
  }
}

// Optional: get all time entries from the sheet (if you want)
export async function getTimeEntries() {
  const sheets = await getSheetsClient();

  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A2:Z`, // Adjust range as per your data columns
    });

    return response.data.values || [];
  } catch (error) {
    console.error('Error fetching time entries from Google Sheets:', error);
    throw error;
  }
}
