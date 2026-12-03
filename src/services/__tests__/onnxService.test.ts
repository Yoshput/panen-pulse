import { describe, it, expect, vi, beforeEach } from 'vitest';
import { loadOnnxModel } from '@/services/ai/onnxService';

describe('onnxService integrity', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects explicitly instead of fabricating predictions when metadata/model are absent', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        headers: new Headers({ 'content-type': 'text/html' }),
      })
    );

    await expect(loadOnnxModel()).rejects.toThrow(/Metadata model tidak ditemukan/i);
  });

  it('rejects when SPA fallback returns HTML instead of JSON metadata', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'text/html; charset=utf-8' }),
      })
    );

    await expect(loadOnnxModel()).rejects.toThrow(/belum tersedia/i);
  });
});
