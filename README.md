# VisionCapture

VisionCapture is a React image capture and annotation workspace built for the LooprAI frontend assignment.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite. Camera access works on `localhost` and on HTTPS deployments.

## Included features

- Rear-camera preferred live preview using `getUserMedia` with ideal 1920×1080 constraints.
- Actual track settings shown in the capture metadata, with clean stream teardown.
- JPEG capture, preview, retake, and local image upload for desktop testing.
- Torch capability detection and state-safe toggle on compatible devices.
- Resolution, file-size, format, and configurable quality classification (Good / Acceptable / Poor).
- Pointer/touch rectangle drawing, selection, movement, labels, deletion, and annotation list management.
- Annotation positions stored in original image coordinates, then rendered as percentages so they stay aligned while the image resizes.
- Responsive desktop/tablet/mobile layout and camera/permission error messages.

## Technical notes

The capture canvas uses the video element's actual `videoWidth` and `videoHeight`, so no fixed resolution is assumed. Quality is a lightweight diagnostic based on dimensions and encoded size; it is not a focus or sharpness detector. The editor converts pointer coordinates from its displayed rectangle into the original image coordinate system before storing boxes. This keeps boxes attached to the same image regions across responsive sizes.

## GitHub Pages

The Vite config uses a relative base path, so the production bundle can be served from a repository subpath. Build with `npm run build`, then publish the `dist` folder from the `gh-pages` branch or configure a GitHub Actions Pages workflow.

## Known limitations

Torch support varies by browser and device. Camera capture requires a secure context (HTTPS or localhost), and browser permission prompts cannot be automated by the application.
