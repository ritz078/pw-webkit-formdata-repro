import { test, expect } from '@playwright/test';

test('Response.formData() works with multipart/form-data', async ({ page }) => {
  await page.goto('about:blank');

  const result = await page.evaluate(async () => {
    const boundary = '----WebKitFormBoundary1234';
    const body = [
      `--${boundary}`,
      'Content-Disposition: form-data; name="field1"',
      '',
      'value1',
      `--${boundary}`,
      'Content-Disposition: form-data; name="file1"; filename="test.png"',
      'Content-Type: image/png',
      '',
      'PNG_BINARY_DATA',
      `--${boundary}--`,
    ].join('\r\n');

    const response = new Response(body, {
      headers: { 'Content-Type': `multipart/form-data; boundary=${boundary}` },
    });

    try {
      const fd = await response.formData();
      return { success: true, keys: Array.from(fd.keys()) };
    } catch (e: any) {
      return { success: false, error: `${e.name}: ${e.message}` };
    }
  });

  expect(result.success, `formData() failed: ${JSON.stringify(result)}`).toBe(true);
  expect(result.keys).toEqual(['field1', 'file1']);
});
