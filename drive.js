// Vercel Serverless Function: Proxy tải file Excel (.xlsx) từ link thư mục Google Drive công khai
// Yêu cầu đặt biến môi trường GOOGLE_DRIVE_API_KEY (tùy chọn) trên Vercel để hỗ trợ thư mục có nhiều file
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const rawUrl = String(req.query.url || '').trim();
  if (!rawUrl.includes('drive.google.com')) {
    return res.status(400).json({ error: 'Đường link không phải Google Drive hợp lệ.' });
  }

  try {
    // 1. Trích xuất Folder ID hoặc File ID
    const folderMatch = rawUrl.match(/\/folders\/([a-zA-Z0-9_-]+)/);
    const fileMatch = rawUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || rawUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);

    if (fileMatch && !folderMatch) {
      const fid = fileMatch[1];
      const dl = await fetch(`https://drive.google.com/uc?export=download&id=${fid}`);
      if (!dl.ok) throw new Error('Không tải được file Drive. Vui lòng kiểm tra quyền chia sẻ công khai.');
      const buf = Buffer.from(await dl.arrayBuffer());
      return res.status(200).json({ files: [{ name: `${fid}.xlsx`, base64: buf.toString('base64') }] });
    }

    if (!folderMatch) {
      return res.status(400).json({ error: 'Không tìm thấy ID thư mục hoặc file trong link Google Drive.' });
    }

    const folderId = folderMatch[1];
    const apiKey = process.env.GOOGLE_DRIVE_API_KEY || '';
    if (!apiKey) {
      return res.status(400).json({
        error: 'Chưa cấu hình biến môi trường GOOGLE_DRIVE_API_KEY trên Vercel để liệt kê thư mục tự động.'
      });
    }

    const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
    const listUrl = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,mimeType)&key=${apiKey}`;
    const listRes = await fetch(listUrl);
    if (!listRes.ok) throw new Error('Không đọc được danh sách file trong thư mục Drive.');
    const listJson = await listRes.json();

    const excelFiles = (listJson.files || []).filter(f =>
      /\.(xlsx|xls|csv)$/i.test(f.name) ||
      f.mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      f.mimeType === 'application/vnd.google-apps.spreadsheet'
    );

    const files = [];
    for (const f of excelFiles) {
      let dlUrl = `https://www.googleapis.com/drive/v3/files/${f.id}?alt=media&key=${apiKey}`;
      if (f.mimeType === 'application/vnd.google-apps.spreadsheet') {
        dlUrl = `https://www.googleapis.com/drive/v3/files/${f.id}/export?mimeType=application/vnd.openxmlformats-officedocument.spreadsheetml.sheet&key=${apiKey}`;
      }
      const r = await fetch(dlUrl);
      if (r.ok) {
        const buf = Buffer.from(await r.arrayBuffer());
        files.push({ name: f.name, base64: buf.toString('base64') });
      }
    }

    return res.status(200).json({ files });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Lỗi kết nối Google Drive.' });
  }
}
