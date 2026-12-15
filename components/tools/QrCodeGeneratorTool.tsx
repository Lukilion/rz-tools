'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Download, Link2, Lock, MessageCircle, UserRound, Wifi } from 'lucide-react';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { triggerDownload } from '@/lib/siteConfig';

type EcLevel = 'L' | 'M' | 'Q' | 'H';
type QrPreset = 'url' | 'wifi' | 'vcard' | 'whatsapp';
type WifiSecurity = 'WPA' | 'WEP' | 'nopass';

function escapeWifi(val: string) {
  return val.replace(/([\\;,:"])/g, '\\$1');
}

export function QrCodeGeneratorTool() {
  const { settings } = useFirebase();
  const [preset, setPreset] = useState<QrPreset>('url');

  // URL / Text
  const [content, setContent] = useState<string>('https://tools.reliablzz.com');

  // WiFi preset
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiSec, setWifiSec] = useState<WifiSecurity>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);

  // vCard preset
  const [vcName, setVcName] = useState('');
  const [vcOrg, setVcOrg] = useState('');
  const [vcPhone, setVcPhone] = useState('');
  const [vcEmail, setVcEmail] = useState('');
  const [vcWebsite, setVcWebsite] = useState('');

  // WhatsApp preset
  const [waPhone, setWaPhone] = useState('');
  const [waMessage, setWaMessage] = useState('');

  // Style controls
  const [fgColor, setFgColor] = useState<string>('#0E0F12');
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [size, setSize] = useState<number>(512);
  const [margin, setMargin] = useState<number>(2);
  const [ecLevel, setEcLevel] = useState<EcLevel>('M');

  const [pngDataUrl, setPngDataUrl] = useState<string>('');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const computedPayload = useMemo(() => {
    if (preset === 'url') {
      return content.trim();
    }
    if (preset === 'wifi') {
      if (!wifiSsid.trim()) return '';
      return `WIFI:T:${wifiSec};S:${escapeWifi(wifiSsid.trim())};P:${escapeWifi(wifiPass)};H:${wifiHidden ? 'true' : 'false'};;`;
    }
    if (preset === 'vcard') {
      if (!vcName.trim() && !vcPhone.trim() && !vcEmail.trim()) return '';
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${vcName.trim() || 'Contact'}`,
      ];
      if (vcOrg.trim()) lines.push(`ORG:${vcOrg.trim()}`);
      if (vcPhone.trim()) lines.push(`TEL;TYPE=CELL:${vcPhone.trim()}`);
      if (vcEmail.trim()) lines.push(`EMAIL:${vcEmail.trim()}`);
      if (vcWebsite.trim()) lines.push(`URL:${vcWebsite.trim()}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }
    // WhatsApp
    const digits = waPhone.replace(/[^\d]/g, '');
    if (!digits) return '';
    const base = `https://wa.me/${digits}`;
    return waMessage.trim() ? `${base}?text=${encodeURIComponent(waMessage.trim())}` : base;
  }, [
    content,
    preset,
    vcEmail,
    vcName,
    vcOrg,
    vcPhone,
    vcWebsite,
    waMessage,
    waPhone,
    wifiHidden,
    wifiPass,
    wifiSec,
    wifiSsid,
  ]);

  useEffect(() => {
    let active = true;
    if (!computedPayload) {
      return;
    }

    (async () => {
      try {
        const QRCode = await import('qrcode');
        const opts = {
          width: size,
          margin,
          errorCorrectionLevel: ecLevel,
          color: {
            dark: fgColor,
            light: bgColor,
          },
        };
        const [dataUrl, svg] = await Promise.all([
          QRCode.toDataURL(computedPayload, opts),
          QRCode.toString(computedPayload, { ...opts, type: 'svg' }),
        ]);
        if (!active) return;
        setPngDataUrl(dataUrl);
        setSvgMarkup(svg);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to encode QR code.');
      }
    })();

    return () => {
      active = false;
    };
  }, [bgColor, computedPayload, ecLevel, fgColor, margin, size]);

  const activePngUrl = computedPayload ? pngDataUrl : '';
  const activeSvgMarkup = computedPayload ? svgMarkup : '';

  const downloadPng = async () => {
    if (!activePngUrl) return;
    const res = await fetch(activePngUrl);
    const blob = await res.blob();
    const filename = `reliablz-qr-${preset}.png`;
    void saveCachedFiles(
      'qr-code-generator',
      [{ filename, blob, meta: `${size}×${size} PNG` }],
      settings.fileCacheMinutes
    );
    triggerDownload(blob, filename);
  };

  const downloadSvg = () => {
    if (!activeSvgMarkup) return;
    const blob = new Blob([activeSvgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const filename = `reliablz-qr-${preset}.svg`;
    void saveCachedFiles(
      'qr-code-generator',
      [{ filename, blob, meta: 'Vector SVG' }],
      settings.fileCacheMinutes
    );
    triggerDownload(blob, filename);
  };

  return (
    <div className="space-y-6">
      {/* Preset Switcher */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setPreset('url')}
          className={preset === 'url' ? 'btn-primary !px-3.5 !py-2 !text-xs' : 'btn-secondary !px-3.5 !py-2 !text-xs'}
        >
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
          URL / Text
        </button>
        <button
          type="button"
          onClick={() => setPreset('wifi')}
          className={preset === 'wifi' ? 'btn-primary !px-3.5 !py-2 !text-xs' : 'btn-secondary !px-3.5 !py-2 !text-xs'}
        >
          <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
          Wi-Fi Network
        </button>
        <button
          type="button"
          onClick={() => setPreset('vcard')}
          className={preset === 'vcard' ? 'btn-primary !px-3.5 !py-2 !text-xs' : 'btn-secondary !px-3.5 !py-2 !text-xs'}
        >
          <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
          vCard Contact
        </button>
        <button
          type="button"
          onClick={() => setPreset('whatsapp')}
          className={preset === 'whatsapp' ? 'btn-primary !px-3.5 !py-2 !text-xs' : 'btn-secondary !px-3.5 !py-2 !text-xs'}
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          WhatsApp Chat
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-4 lg:col-span-7">
          {preset === 'url' && (
            <div>
              <label htmlFor="qr-text" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Website URL or Plain Text
              </label>
              <textarea
                id="qr-text"
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste a website URL, email, or custom text — e.g. https://reliablzz.com"
                className="rz-input mt-1.5 resize-none"
              />
            </div>
          )}

          {preset === 'wifi' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="qr-wifi-ssid" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Wi-Fi Network Name (SSID)
                </label>
                <input
                  id="qr-wifi-ssid"
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="e.g. Studio_Guest_5G"
                  className="rz-input mt-1"
                />
              </div>
              <div>
                <label htmlFor="qr-wifi-sec" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Security
                </label>
                <select
                  id="qr-wifi-sec"
                  value={wifiSec}
                  onChange={(e) => setWifiSec(e.target.value as WifiSecurity)}
                  className="rz-input mt-1 text-sm"
                >
                  <option value="WPA" className="bg-white dark:bg-[#1A1B1E]">WPA / WPA2 / WPA3</option>
                  <option value="WEP" className="bg-white dark:bg-[#1A1B1E]">WEP</option>
                  <option value="nopass" className="bg-white dark:bg-[#1A1B1E]">Open (No Password)</option>
                </select>
              </div>
              {wifiSec !== 'nopass' && (
                <div>
                  <label htmlFor="qr-wifi-pass" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Wi-Fi Password
                  </label>
                  <input
                    id="qr-wifi-pass"
                    type="text"
                    value={wifiPass}
                    onChange={(e) => setWifiPass(e.target.value)}
                    placeholder="Enter network password"
                    className="rz-input mt-1"
                  />
                </div>
              )}
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs text-[#2E3035] dark:text-[#E4E5E7] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wifiHidden}
                    onChange={(e) => setWifiHidden(e.target.checked)}
                    className="h-4 w-4 accent-white"
                  />
                  Hidden SSID Network
                </label>
              </div>
            </div>
          )}

          {preset === 'vcard' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="vc-name" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Full Name
                </label>
                <input
                  id="vc-name"
                  type="text"
                  value={vcName}
                  onChange={(e) => setVcName(e.target.value)}
                  placeholder="e.g. Hassan Tariq"
                  className="rz-input mt-1"
                />
              </div>
              <div>
                <label htmlFor="vc-org" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Company / Organization
                </label>
                <input
                  id="vc-org"
                  type="text"
                  value={vcOrg}
                  onChange={(e) => setVcOrg(e.target.value)}
                  placeholder="e.g. Reliablz Studio"
                  className="rz-input mt-1"
                />
              </div>
              <div>
                <label htmlFor="vc-phone" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Mobile / Phone
                </label>
                <input
                  id="vc-phone"
                  type="tel"
                  value={vcPhone}
                  onChange={(e) => setVcPhone(e.target.value)}
                  placeholder="e.g. +1 555 019 2834"
                  className="rz-input mt-1"
                />
              </div>
              <div>
                <label htmlFor="vc-email" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Email Address
                </label>
                <input
                  id="vc-email"
                  type="email"
                  value={vcEmail}
                  onChange={(e) => setVcEmail(e.target.value)}
                  placeholder="e.g. contact@reliablzz.com"
                  className="rz-input mt-1"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="vc-web" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Website URL
                </label>
                <input
                  id="vc-web"
                  type="url"
                  value={vcWebsite}
                  onChange={(e) => setVcWebsite(e.target.value)}
                  placeholder="e.g. https://reliablzz.com"
                  className="rz-input mt-1"
                />
              </div>
            </div>
          )}

          {preset === 'whatsapp' && (
            <div className="space-y-3">
              <div>
                <label htmlFor="wa-phone" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  WhatsApp Number (with country code, no spaces)
                </label>
                <input
                  id="wa-phone"
                  type="tel"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder="e.g. +923001234567 or +15551234567"
                  className="rz-input mt-1"
                />
              </div>
              <div>
                <label htmlFor="wa-msg" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Pre-filled Message (Optional)
                </label>
                <textarea
                  id="wa-msg"
                  rows={2}
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  placeholder="e.g. Hi! I scanned your QR code and would like a project quote."
                  className="rz-input mt-1 resize-none"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label htmlFor="qr-fg" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Foreground
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="qr-fg"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-9 w-11 cursor-pointer rounded border border-[#E4E5E7] dark:border-[#2A2C30] bg-transparent"
                />
                <span className="font-mono text-xs text-[#2E3035] dark:text-[#E4E5E7] uppercase">{fgColor}</span>
              </div>
            </div>

            <div>
              <label htmlFor="qr-bg" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Background
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="qr-bg"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-9 w-11 cursor-pointer rounded border border-[#E4E5E7] dark:border-[#2A2C30] bg-transparent"
                />
                <span className="font-mono text-xs text-[#2E3035] dark:text-[#E4E5E7] uppercase">{bgColor}</span>
              </div>
            </div>

            <div>
              <label htmlFor="qr-ec" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Error Correction
              </label>
              <select
                id="qr-ec"
                value={ecLevel}
                onChange={(e) => setEcLevel(e.target.value as EcLevel)}
                className="rz-input mt-1.5 text-sm"
              >
                <option value="L" className="bg-white dark:bg-[#1A1B1E]">Low (7%)</option>
                <option value="M" className="bg-white dark:bg-[#1A1B1E]">Medium (15%)</option>
                <option value="Q" className="bg-white dark:bg-[#1A1B1E]">Quartile (25%)</option>
                <option value="H" className="bg-white dark:bg-[#1A1B1E]">High (30%)</option>
              </select>
            </div>

            <div>
              <label htmlFor="qr-size" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                PNG Size (px)
              </label>
              <select
                id="qr-size"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="rz-input mt-1.5 text-sm tabular-nums"
              >
                <option value={256} className="bg-white dark:bg-[#1A1B1E]">256 × 256</option>
                <option value={512} className="bg-white dark:bg-[#1A1B1E]">512 × 512</option>
                <option value={1024} className="bg-white dark:bg-[#1A1B1E]">1024 × 1024</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="qr-margin" className="font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Quiet-Zone Margin
              </label>
              <span className="tabular-nums text-[#18191B] dark:text-white">{margin} modules</span>
            </div>
            <input
              id="qr-margin"
              type="range"
              min={0}
              max={6}
              value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="mt-2 w-full accent-white cursor-pointer"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-amber-900 dark:text-amber-200">
              {error}
            </p>
          )}
        </div>

        {/* Preview & Download */}
        <div className="flex flex-col items-center justify-between rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-6 lg:col-span-5">
          {activePngUrl ? (
            <img
              src={activePngUrl}
              alt="Generated custom QR code"
              className="h-56 w-56 rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] object-contain shadow-lg"
            />
          ) : (
            <div className="flex h-56 w-56 items-center justify-center rounded-xl border border-dashed border-[#E4E5E7] dark:border-[#2A2C30] px-4 text-center text-xs text-[#5F6268] dark:text-[#95979D]">
              Fill in the fields to preview your {preset.toUpperCase()} QR code
            </div>
          )}

          <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={downloadPng}
              disabled={!activePngUrl}
              className="btn-primary flex-1 !py-2.5 !text-xs"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download PNG
            </button>
            <button
              type="button"
              onClick={downloadSvg}
              disabled={!activeSvgMarkup}
              className="btn-secondary flex-1 !py-2.5 !text-xs"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download SVG
            </button>
          </div>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#95979D]">
        <Lock className="h-3.5 w-3.5 text-[#18191B] dark:text-white" aria-hidden="true" />
        Always free · Static URL, Wi-Fi, vCard, and WhatsApp QR codes generated locally never expire and never track scans.
      </p>
    </div>
  );
}
