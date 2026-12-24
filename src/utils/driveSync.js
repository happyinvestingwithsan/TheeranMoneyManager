export const DEFAULT_GOOGLE_CLIENT_ID =
  '201448966043-co00g7pjn44bbcoh0rkp358dvno18tct.apps.googleusercontent.com';

const DRIVE_FOLDER_NAME = 'KidsMoneyManager';
const DRIVE_FILE_NAME = 'theeran-money-garden.json';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';

let tokenClient = null;
let cachedToken = null;

export function isGoogleScriptReady() {
  return Boolean(window.google?.accounts?.oauth2);
}

export function connectGoogleDrive(clientId) {
  return new Promise((resolve, reject) => {
    if (!isGoogleScriptReady()) {
      reject(new Error('Google Sign-In script is still loading. Please try again in a second.'));
      return;
    }
    const effectiveId = (clientId || DEFAULT_GOOGLE_CLIENT_ID).trim();
    if (!effectiveId) {
      reject(new Error('Missing Google OAuth Client ID.'));
      return;
    }

    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: effectiveId,
      scope: DRIVE_SCOPE,
      callback: (resp) => {
        if (resp.error) {
          reject(new Error(resp.error_description || resp.error));
          return;
        }
        cachedToken = resp.access_token;
        resolve(resp.access_token);
      },
    });

    tokenClient.requestAccessToken({ prompt: cachedToken ? '' : 'consent' });
  });
}

async function findOrCreateFolder(accessToken) {
  const query = encodeURIComponent(
    `name='${DRIVE_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`
  );
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)&spaces=drive`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    throw new Error(`Drive folder search failed (${res.status})`);
  }
  const data = await res.json();
  if (data.files?.[0]?.id) {
    return data.files[0].id;
  }

  const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: DRIVE_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });
  if (!createRes.ok) {
    throw new Error(`Drive folder creation failed (${createRes.status})`);
  }
  const created = await createRes.json();
  return created.id;
}

async function findDriveFileId(accessToken, folderId) {
  const inFolderQuery = encodeURIComponent(
    `name='${DRIVE_FILE_NAME}' and '${folderId}' in parents and trashed=false`
  );
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${inFolderQuery}&fields=files(id,name,modifiedTime)&spaces=drive`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    throw new Error(`Drive search failed (${res.status})`);
  }
  const data = await res.json();
  return data.files?.[0]?.id || null;
}

export async function loadFromGoogleDrive(accessToken) {
  const token = accessToken || cachedToken;
  if (!token) throw new Error('Not signed in to Google Drive');

  const folderId = await findOrCreateFolder(token);
  const fileId = await findDriveFileId(token, folderId);
  if (!fileId) return null;

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!res.ok) {
    throw new Error(`Drive download failed (${res.status})`);
  }
  return await res.json();
}

export async function saveToGoogleDrive(payload, accessToken) {
  const token = accessToken || cachedToken;
  if (!token) throw new Error('Not signed in to Google Drive');

  const folderId = await findOrCreateFolder(token);
  const fileId = await findDriveFileId(token, folderId);
  const jsonBody = JSON.stringify(payload, null, 2);

  if (fileId) {
    const res = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: jsonBody,
      }
    );
    if (!res.ok) throw new Error(`Drive update failed (${res.status})`);
    const updated = await res.json();
    return { ...updated, syncedAt: new Date().toISOString() };
  }

  const boundary = '-------theeran_garden_boundary';
  const metadata = JSON.stringify({
    name: DRIVE_FILE_NAME,
    mimeType: 'application/json',
    parents: [folderId],
  });
  const multipartBody =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${metadata}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/json\r\n\r\n` +
    `${jsonBody}\r\n` +
    `--${boundary}--`;

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary="${boundary}"`,
      },
      body: multipartBody,
    }
  );
  if (!res.ok) throw new Error(`Drive create failed (${res.status})`);
  const created = await res.json();
  return { ...created, syncedAt: new Date().toISOString() };
}
