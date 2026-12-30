# Fonts

The `-latin` files hold only the characters in English text, which makes them about half the size of the complete fonts. `app.css` says which characters each file covers.

To make them again after changing a font, install `fonttools` and `brotli` with pip and run this in `apps/simeongriggs.dev/public/fonts`:

```sh
for font in Archivo-Variable Archivo-VariableItalic JetBrainsMono-Regular JetBrainsMono-Bold; do
  pyftsubset "$font.woff2" --flavor=woff2 --layout-features='*' \
    --output-file="$font-latin.woff2" \
    --unicodes='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212,U+2215,U+FEFF,U+FFFD'
done
```

The `.ttf` files are used to draw social images.
