import ExcelJS from 'exceljs';
import { Contact } from '../types';

/**
 * Export contacts list to .xlsx file with custom styling
 */
export async function exportContactsToExcel(contacts: Contact[], filename = '名片資料庫.xlsx') {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'CardMind 名片王';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet('聯絡人資料');

  // Define headers
  worksheet.columns = [
    { header: '姓名', key: 'name', width: 16 },
    { header: '公司', key: 'company', width: 24 },
    { header: '職稱', key: 'title', width: 18 },
    { header: '電話', key: 'phone', width: 18 },
    { header: 'Email', key: 'email', width: 26 },
    { header: '公司地址', key: 'address', width: 32 },
    { header: '網站', key: 'website', width: 24 },
    { header: '標籤', key: 'tags', width: 20 },
    { header: '產業', key: 'industry', width: 16 },
    { header: '地區', key: 'region', width: 14 },
    { header: '收藏', key: 'isFavorite', width: 10 },
    { header: '建立日期', key: 'createdDate', width: 18 },
    { header: '最後聯絡日期', key: 'lastContactDate', width: 18 },
    { header: '備註', key: 'notes', width: 30 },
  ];

  // Header styling
  const headerRow = worksheet.getRow(1);
  headerRow.height = 28;
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1E293B' }, // Slate 800
    };
    cell.font = {
      name: 'Arial',
      size: 11,
      bold: true,
      color: { argb: 'FFFFFFFF' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  // Add rows
  contacts.forEach((contact, idx) => {
    const row = worksheet.addRow({
      name: contact.name,
      company: contact.company,
      title: contact.title,
      phone: contact.phone,
      email: contact.email,
      address: contact.address,
      website: contact.website,
      tags: Array.isArray(contact.tags) ? contact.tags.join(', ') : '',
      industry: contact.industry,
      region: contact.region,
      isFavorite: contact.isFavorite ? '是' : '否',
      createdDate: contact.createdDate,
      lastContactDate: contact.lastContactDate,
      notes: contact.notes,
    });

    row.height = 22;
    // Zebra striping
    if (idx % 2 === 1) {
      row.eachCell((cell) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8FAFC' }, // Slate 50
        };
      });
    }

    row.eachCell((cell) => {
      cell.border = {
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      };
      cell.alignment = { vertical: 'middle' };
    });
  });

  // Write buffer and download
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
