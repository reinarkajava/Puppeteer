import puppeteer from "puppeteer";

const browser = await puppeteer.launch({
  headless: false,
  devtools: true,
  defaultViewport: null,
});

const page = await browser.newPage();
const base = "https://the-internet.herokuapp.com";

//1. AB Test
await page.goto(`${base}/abtest`);
const abHeading = await page.$eval("h3", el => el.textContent.trim());
console.log(abHeading);


//2. Lisa/Eemalda elemendid
await page.goto(`${base}/add_remove_elements/`);

const addButtonSelector = 'button[onclick="addElement()"]';

// Klõpsa kaks korda
await page.click(addButtonSelector);
await page.click(addButtonSelector);


let deleteButtons = await page.$$(`button[onclick="deleteElement()"]`);
console.log(`Number of Delete buttons: ${deleteButtons.length}`);


await deleteButtons[0].click();

deleteButtons = await page.$$(`button[onclick="deleteElement()"]`);
console.log(`Number of Delete buttons: ${deleteButtons.length}`);


//3. Katkised pildid
await page.goto(`${base}/broken_images`);

const images = await page.$$("img");

for (const img of images) {
  const loaded = await img.evaluate(image => 
    image.complete && image.naturalWidth !== 0
  );

  const src = await img.evaluate(image => image.src);

  if (loaded) {
    console.log(`Image loaded successfully: ${src}`);
  } else {
    console.log(`Broken image detected: ${src}`);
  }
}


//4. Checkboxes
await page.goto(`${base}/checkboxes`);

const checkboxHandles = await page.$$('input[type="checkbox"]');


for (const checkbox of checkboxHandles) {
  const isChecked = await checkbox.evaluate(el => el.checked);
  if (!isChecked) {
    await checkbox.click();
  }
}

// Kontroll
const checkedStates = await Promise.all(
  checkboxHandles.map(cb => cb.evaluate(el => el.checked))
);

console.log(`Checkboxes checked: ${checkedStates.every(Boolean)}`);


//5. Alertid 
await page.goto(`${base}/context_menu`);

await page.waitForSelector("#hot-spot");

page.on("dialog", async dialog => {
  console.log(`Dialog message: ${dialog.message()}`);
  await dialog.accept();
});

await page.click("#hot-spot", { button: "right" });


//6. Elemendid

await page.goto(`${base}/disappearing_elements`);

const navItems = await page.$$("#content ul li");
console.log(`Number of navigation elements: ${navItems.length}`);

for (const item of navItems) {
  const text = await item.evaluate(el => el.textContent.trim());
  console.log(`- ${text}`);
}


//7. Dropdown

await page.goto(`${base}/dropdown`);

await page.select("#dropdown", "2");

const selected = await page.$eval("#dropdown", el => el.value);
console.log(`Selected value: ${selected}`);


/* --------------------------------------------------------- */
await browser.close();
