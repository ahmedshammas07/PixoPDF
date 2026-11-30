export const siteFaq: { q: string; a: string }[] = [
  {
    q: 'Are my files uploaded to a server?',
    a: 'No. All tools run inside your web browser using your own device. Your documents are not sent to PixoPDF or to any other server. The website itself is delivered by a static host, which, like any web host, may keep ordinary visit logs such as the page you opened.',
  },
  {
    q: 'Do I need to create an account?',
    a: 'No. There are no accounts, no sign-up and no payment. Open a tool and use it.',
  },
  {
    q: 'What is the difference between lossless and lossy?',
    a: 'Lossless operations such as merging, splitting, rotating and reordering copy your pages exactly, so nothing about their quality changes. Lossy operations such as making JPG images or shrinking with image compression throw away some detail to save space. That detail cannot be brought back, so keep your original file.',
  },
  {
    q: 'Is PDF compression always lossless?',
    a: 'No. PixoPDF offers a lossless Optimise mode, which often saves only a little, and a lossy Smaller file mode that redraws pages as JPEG images. The second mode can save much more but makes text non-selectable.',
  },
  {
    q: 'Is there a file size limit?',
    a: 'PDFs can be up to 150 MB and images up to 40 MB. Because everything happens in your browser, very large files can still run out of memory on older phones and computers. If that happens, try a smaller file.',
  },
  {
    q: 'Can I open a PDF when I forgot its password?',
    a: 'No. The Unlock tool only works if you type the correct password. It does not guess or crack passwords.',
  },
  {
    q: 'Which browsers work?',
    a: 'Current versions of Chrome, Edge, Firefox and Safari on computers, phones and tablets. Older browsers may not support the features the PDF engine needs.',
  },
  {
    q: 'Why is Protect PDF marked Coming Soon?',
    a: 'Adding a password requires real encryption. PixoPDF will only offer it when it can be done correctly and tested, rather than pretending.',
  },
];
