const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  const filePath = path.join(__dirname, 'CoRide_Project_Report.html');
  const fileUrl = `file://${filePath}`;
  
  console.log('Loading HTML file:', fileUrl);
  await page.goto(fileUrl, { waitUntil: 'networkidle2' });
  
  console.log('Generating PDF...');
  await page.pdf({
    path: path.join(__dirname, 'CoRide_Project_Report.pdf'),
    format: 'A4',
    margin: {
      top: '0.5in',
      right: '0.5in',
      bottom: '0.5in',
      left: '0.5in'
    },
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<div></div>',
    footerTemplate: '<div style="text-align: center; font-size: 10px; width: 100%; padding-bottom: 0.2in;"><span class="pageNumber"></span> / <span class="totalPages"></span></div>'
  });
  
  console.log('PDF generated successfully: CoRide_Project_Report.pdf');
  await browser.close();
})();
