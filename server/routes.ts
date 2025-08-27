import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTeacherSchema, pinSetupSchema, pinValidationSchema } from "@shared/schema";
import bcrypt from "bcryptjs";

// Import Google Sheets helper
import { getSheetsClient } from '../googleSheetsClient';

export async function registerRoutes(app: Express): Promise<Server> {
  // ... other routes unchanged

  app.post("/api/teachers/:id/checkout", async (req, res) => {
    try {
      const { id } = req.params;
      const teacher = await storage.getTeacher(id);

      if (!teacher) {
        return res.status(404).json({ message: "Teacher not found" });
      }

      if (!teacher.isCheckedIn || !teacher.currentCheckInTime) {
        return res.status(400).json({ message: "Teacher not checked in" });
      }

      const now = new Date();
      const checkInTime = new Date(teacher.currentCheckInTime);
      const hoursWorked = (now.getTime() - checkInTime.getTime()) / (1000 * 60 * 60);

      const maxHours = parseFloat(teacher.maxBillableHours);
      const billableHours = Math.min(hoursWorked, maxHours);
      const pay = billableHours * parseFloat(teacher.hourlyRate);

      // Update teacher check-out status
      const updatedTeacher = await storage.updateTeacher(id, {
        isCheckedIn: false,
        currentCheckInTime: null,
      });

      // Find today's time entry and update it
      const today = now.toISOString().split("T")[0];
      const timeEntries = await storage.getTimeEntriesByTeacher(id);
      const todayEntry = timeEntries.find(
        (entry) => entry.date === today && !entry.checkOutTime
      );

      if (todayEntry) {
        await storage.updateTimeEntry(todayEntry.id, {
          checkOutTime: now,
          hoursWorked: hoursWorked.toString(),
          billableHours: billableHours.toString(),
          pay: pay.toString(),
        });

        // Now push this data to Google Sheets
        const sheets = await getSheetsClient();

        const spreadsheetId = 'YOUR_SPREADSHEET_ID_HERE';  // <== REPLACE with your actual sheet ID
        const sheetName = 'Sheet1';  // or your actual sheet tab name

        const values = [
          [
            teacher.name,
            today,
            checkInTime.toISOString(),
            now.toISOString(),
            hoursWorked.toFixed(2),
            billableHours.toFixed(2),
            teacher.hourlyRate,
            pay.toFixed(2),
          ],
        ];

        await sheets.spreadsheets.values.append({
          spreadsheetId,
          range: `${sheetName}!A:H`,
          valueInputOption: 'USER_ENTERED',
          requestBody: { values },
        });
      }

      res.json(updatedTeacher);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to check out" });
    }
  });

  // ... other routes unchanged

  const httpServer = createServer(app);
  return httpServer;
}
