import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import cappuccinoImage from './assets/cappuccino.svg';
import coldBrewImage from './assets/cold-brew.svg';
import avocadoToastImage from './assets/avocado-toast.svg';
import baiSachChroukImage from './assets/bai-sach-chrouk-photo.jpg';
import beefLokLakImage from './assets/beef-lok-lak-photo.jpg';
import croissantImage from './assets/croissant.svg';
import espressoImage from './assets/espresso.svg';
import fishAmokImage from './assets/fish-amok-photo.jpg';
import latteImage from './assets/latte.svg';
import pancakesImage from './assets/pancakes.svg';
import sandwichImage from './assets/sandwich.svg';
import { auth, googleProvider } from './firebase.js';
import { foodProductTranslations, languageLocales, languageOptions, sampleProductTranslations, translations } from './translations.js';

const productImages = {
	cappuccino: cappuccinoImage,
	latte: latteImage,
	coldBrew: coldBrewImage,
	default: espressoImage,
};

function getProductImage(name = '') {
	const productName = name.toLowerCase();
	if (productName.includes('cappuccino')) return productImages.cappuccino;
	if (productName.includes('latte')) return productImages.latte;
	if (productName.includes('cold brew')) return productImages.coldBrew;
	return productImages.default;
}

const sampleProducts = [
	{ id: 'house-cappuccino', name: 'House cappuccino', description: 'Double espresso, silky steamed milk, and a soft layer of foam.', cost: 1.5, price: 4.5, discount: 0, image: productImages.cappuccino },
	{ id: 'maple-oat-latte', name: 'Maple oat latte', description: 'Our signature espresso with creamy oat milk and a touch of maple.', cost: 1.8, price: 5.25, discount: 0, image: productImages.latte },
	{ id: 'cold-brew', name: 'Cold brew', description: 'Slow-steeped for 18 hours for a smooth, refreshing finish.', cost: 1.25, price: 4.75, discount: 0, image: productImages.coldBrew },
];

const foodProducts = [
	{ id: 'butter-croissant', name: 'Butter croissant', description: 'Flaky outside, tender inside, and full of buttery aroma.', price: 3.75, image: croissantImage },
	{ id: 'avocado-toast', name: 'Avocado toast', description: 'Toasted sourdough topped with fresh avocado and greens.', price: 7.5, image: avocadoToastImage },
	{ id: 'blueberry-pancakes', name: 'Blueberry pancakes', description: 'Fluffy pancakes served with blueberries and maple syrup.', price: 8.25, image: pancakesImage },
	{ id: 'grilled-sandwich', name: 'Grilled chicken sandwich', description: 'Grilled chicken, cheese, and fresh greens on warm toasted bread.', price: 9.5, image: sandwichImage },
	{ id: 'fish-amok', name: 'Fish Amok', description: 'Steamed fish in rich coconut curry with fragrant Cambodian herbs.', price: 6.5, image: fishAmokImage, photoTitle: 'Fish Amok - Khmer specialty', photoAuthor: 'Ben Yapp', photoSource: 'https://commons.wikimedia.org/wiki/File:Fish_Amok-_Khmer_specialty.jpg', photoLicense: 'CC BY 2.0', photoLicenseUrl: 'https://creativecommons.org/licenses/by/2.0/' },
	{ id: 'bai-sach-chrouk', name: 'Bai Sach Chrouk', description: 'Grilled marinated pork over rice, served with crisp pickles.', price: 4.5, image: baiSachChroukImage, photoTitle: 'Char Siew and Roasted Pork Rice', photoAuthor: 'Juay Ding Hong', photoSource: 'https://commons.wikimedia.org/wiki/File:Char_Siew_and_Roasted_Pork_Rice.jpg', photoLicense: 'CC BY-SA 4.0', photoLicenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
	{ id: 'beef-lok-lak', name: 'Beef Lok Lak', description: 'Tender stir-fried beef with greens, rice, and pepper-lime sauce.', price: 6.75, image: beefLokLakImage, photoTitle: 'Beef Lok Lak', photoAuthor: 'James Antrobus', photoSource: 'https://commons.wikimedia.org/wiki/File:Beef_Lok_Lak.jpg', photoLicense: 'CC BY 2.0', photoLicenseUrl: 'https://creativecommons.org/licenses/by/2.0/' },
];

const productsStorageKey = 'common-grounds-products';
const languageStorageKey = 'sr-coffee-language';

function loadLanguagePreference() {
	try {
		const savedLanguage = window.localStorage.getItem(languageStorageKey);
		const language = languageOptions.some((option) => option.value === savedLanguage) ? savedLanguage : 'en';
		return { language, error: '' };
	} catch {
		return { language: 'en', error: 'languageLoadError' };
	}
}

function isProduct(value) {
	return value !== null
		&& typeof value === 'object'
		&& typeof value.id === 'string'
		&& typeof value.name === 'string'
		&& typeof value.description === 'string'
		&& Number.isFinite(value.cost)
		&& Number.isFinite(value.price)
		&& Number.isFinite(value.discount)
		&& value.cost >= 0
		&& value.price > 0
		&& value.discount >= 0
		&& value.discount <= value.price;
}

function loadProducts() {
	try {
		const savedProducts = window.localStorage.getItem(productsStorageKey);
		if (!savedProducts) return { products: sampleProducts, error: '' };

		const parsedProducts = JSON.parse(savedProducts);
		if (!Array.isArray(parsedProducts) || !parsedProducts.every(isProduct)) {
			return { products: sampleProducts, error: 'storageInvalid' };
		}

		return { products: parsedProducts, error: '' };
	} catch {
		return { products: sampleProducts, error: 'storageLoadError' };
	}
}

function formatPrice(value, language) {
	return new Intl.NumberFormat(languageLocales[language], { style: 'currency', currency: 'USD' }).format(value);
}

function getProductContent(product, language) {
	const originalProduct = sampleProducts.find((sample) => sample.id === product.id);
	const translatedProduct = sampleProductTranslations[language]?.[product.id];
	if (originalProduct
		&& translatedProduct
		&& product.name === originalProduct.name
		&& product.description === originalProduct.description) {
		return translatedProduct;
	}
	return product;
}

function getFoodProductContent(product, language) {
	return foodProductTranslations[language]?.[product.id] || product;
}

function LanguagePicker({ language, label, onChange }) {
	return (
		<label className="coffee-language-picker">
			<span>{label}</span>
			<select aria-label={label} value={language} onChange={onChange}>
				{languageOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
			</select>
		</label>
	);
}

export default function App() {
	const [creating, setCreating] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [message, setMessage] = useState('');
	const [authErrorCode, setAuthErrorCode] = useState('');
	const [signedIn, setSignedIn] = useState(false);
	const [customerName, setCustomerName] = useState('');
	const [catalog, setCatalog] = useState(loadProducts);
	const [productEditor, setProductEditor] = useState(null);
	const [productError, setProductError] = useState('');
	const [languageState, setLanguageState] = useState(loadLanguagePreference);
	const { language, error: languageError } = languageState;
	const t = translations[language];
	const { products, error: storageError } = catalog;

	useEffect(() => {
		if (!auth) return undefined;
		return onAuthStateChanged(auth, (user) => {
			if (user) {
				setCustomerName(user.displayName || user.email || '');
				setCreating(false);
				setSignedIn(true);
			}
		});
	}, []);

	function handleLanguageChange(event) {
		const nextLanguage = event.target.value;
		let error = '';

		try {
			window.localStorage.setItem(languageStorageKey, nextLanguage);
		} catch {
			error = 'languageSaveError';
		}

		setLanguageState({ language: nextLanguage, error });
	}

	function updateProducts(update) {
		setProductError('');
		const updatedProducts = update(products);
		let error = '';

		try {
			window.localStorage.setItem(productsStorageKey, JSON.stringify(updatedProducts));
		} catch {
			error = 'storageSaveError';
		}

		setCatalog({
			products: updatedProducts,
			error,
		});
	}

	function startAddingProduct() {
		setProductError('');
		setProductEditor({ id: '', name: '', description: '', cost: '', price: '', discount: '0', image: '' });
	}

	function startEditingProduct(product) {
		setProductError('');
		setProductEditor({ ...product });
	}

	function handleProductSubmit(event) {
		event.preventDefault();
		const formData = new FormData(event.currentTarget);
		const product = {
			id: productEditor.id || globalThis.crypto.randomUUID(),
			name: String(formData.get('productName') || '').trim(),
			description: String(formData.get('productDescription') || '').trim(),
			image: String(formData.get('productImage') || '').trim() || getProductImage(String(formData.get('productName') || '')),
			cost: Number(formData.get('productCost')),
			price: Number(formData.get('productPrice')),
			discount: Number(formData.get('productDiscount')),
		};

		if (!product.name || !Number.isFinite(product.cost) || product.cost < 0
			|| !Number.isFinite(product.price) || product.price <= 0
			|| !Number.isFinite(product.discount) || product.discount < 0
			|| product.discount > product.price) {
			setProductError('productValidation');
			return;
		}

		const editing = Boolean(productEditor.id);
		updateProducts((currentProducts) => editing
			? currentProducts.map((currentProduct) => currentProduct.id === product.id ? product : currentProduct)
			: [...currentProducts, product]);
		setProductEditor(null);
	}

	function changeMode(create) {
		setCreating(create);
		setMessage('');
	}

	function handleSubmit(event) {
		event.preventDefault();
		const formData = new FormData(event.currentTarget);
		window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
		window.scrollTo(0, 0);
		setMessage('');
		setCustomerName(creating ? String(formData.get('name') || '').trim() : '');
		setSignedIn(true);
	}

	async function handleGoogleSignIn() {
		setMessage('');
		setAuthErrorCode('');
		if (!auth) {
			setMessage('firebaseConfigMissing');
			return;
		}

		try {
			const { user } = await signInWithPopup(auth, googleProvider);
			window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
			window.scrollTo(0, 0);
			setCustomerName(user.displayName || user.email || '');
			setCreating(false);
			setSignedIn(true);
		} catch (error) {
			const errorCode = error?.code;
			console.error('Google sign-in failed:', errorCode || error);
			setAuthErrorCode(errorCode || '');
			setMessage(errorCode === 'auth/popup-blocked' ? 'googlePopupBlocked' : 'googleSignInError');
		}
	}

	async function handleSignOut() {
		if (auth?.currentUser) {
			try {
				await firebaseSignOut(auth);
			} catch {
				setMessage('googleSignInError');
				return;
			}
		}

		window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
		window.scrollTo(0, 0);
		setSignedIn(false);
		setCreating(false);
		setMessage('');
	}

	return (
		<main className="coffee-page" lang={language}>
			<style>{`
				@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600&display=swap');
				*{box-sizing:border-box}body{margin:0}button,input{font:inherit}
				.coffee-page{min-height:100vh;display:grid;place-items:center;padding:36px;background:#f3efe9;color:#30251f;font-family:'DM Sans',sans-serif}
				.coffee-card{width:min(1080px,100%);min-height:650px;display:grid;grid-template-columns:1fr 1fr;overflow:hidden;border-radius:22px;background:#fffdfa;box-shadow:0 24px 75px #432d1f24}
				.coffee-visual{position:relative;display:flex;flex-direction:column;justify-content:space-between;min-height:650px;padding:38px 44px;color:#fffaf3;background:linear-gradient(180deg,#21171024,#211710c7),url('https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1400&q=85') center/cover}
				.coffee-brand{position:relative;z-index:1;display:flex;align-items:center;gap:12px;color:#fffaf3;font-size:18px;font-weight:800;letter-spacing:.12em;text-shadow:0 1px 4px #0008}.coffee-mark{width:38px;height:38px;display:grid;place-items:center;border:1px solid #ffffff88;border-radius:50%;font-size:20px}
				.coffee-story{position:relative;z-index:1;margin:24px 0}.coffee-kicker{margin:0 0 12px;color:#e7c9a4;font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase}.coffee-story h1{margin:0;font:500 clamp(42px,5vw,62px)/1.05 'Playfair Display',Georgia,serif;letter-spacing:-.03em}.coffee-story>p:last-child{max-width:350px;color:#fffaf3c9;font-size:15px;line-height:1.75}
				.coffee-caption{position:relative;z-index:1;color:#fffaf3c9;font-size:12px}.coffee-caption:before{content:'';display:inline-block;width:32px;height:1px;margin:0 12px 4px 0;background:#d7ad7b}
				.coffee-form-side{display:grid;place-items:center;padding:48px 64px}.coffee-form{width:100%;max-width:390px}.coffee-heading{margin-bottom:26px}.coffee-heading .coffee-kicker{margin-bottom:9px;color:#9c7048}.coffee-heading h2{margin:0;font:600 35px/1.2 'Playfair Display',Georgia,serif;letter-spacing:-.03em}.coffee-heading>p:last-child{margin:9px 0 0;color:#817770;font-size:14px}
				.coffee-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;margin-bottom:24px;border-radius:9px;background:#f4f0eb}.coffee-tabs button{height:39px;border:0;border-radius:7px;color:#000;background:transparent;cursor:pointer;font-size:13px;font-weight:600}.coffee-tabs button.active{color:#000;background:#fffdfa;box-shadow:0 2px 8px #34261b14}
				.coffee-field{margin-bottom:16px}.coffee-field label{display:block;margin-bottom:8px;font-size:12px;font-weight:700}.coffee-field label[for="coffee-email"],.coffee-field label[for="coffee-password"]{color:#000;font-size:14px}.coffee-field input{width:100%;height:47px;padding:0 13px;border:1px solid #e6dfd8;border-radius:8px;outline:none;background:white;font-size:13px}.coffee-field input::placeholder{color:#b0a7a0}.coffee-field input#coffee-email,.coffee-field input#coffee-password{color:#000;font-size:14px}.coffee-field input#coffee-email::placeholder,.coffee-field input#coffee-password::placeholder{color:#666;opacity:1}.coffee-field input:focus{border-color:#9b7049;box-shadow:0 0 0 3px #9b70491f}.coffee-password{position:relative}.coffee-password input{padding-right:65px}.coffee-password button{position:absolute;right:10px;top:0;height:47px;border:0;color:#805a3b;background:transparent;cursor:pointer;font-size:11px;font-weight:700}
				.coffee-options{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:3px 0 21px;color:#736961;font-size:12px}.coffee-check{display:flex;align-items:center;gap:7px}.coffee-check input{accent-color:#775238}.coffee-link{padding:0;border:0;color:#805a3b;background:transparent;cursor:pointer;font-size:12px;font-weight:700}
				.coffee-submit{width:100%;height:48px;border:0;border-radius:8px;color:white;background:#543a29;cursor:pointer;font-size:13px;font-weight:700;transition:.2s}.coffee-submit:hover{background:#694a33;transform:translateY(-1px)}
				.coffee-divider{display:flex;align-items:center;gap:12px;margin:22px 0 17px;color:#a69b92;font-size:11px}.coffee-divider:before,.coffee-divider:after{content:'';height:1px;flex:1;background:#eee8e2}.coffee-google{width:100%;height:45px;border:1px solid #e6dfd8;border-radius:8px;color:#443a34;background:#fffdfa;cursor:pointer;font-size:12px;font-weight:600}.coffee-google:hover{background:#f8f4ef}.coffee-google b{margin-right:8px;color:#4285f4;font:700 16px Arial}
				.coffee-bottom{margin:22px 0 0;color:#8d837c;text-align:center;font-size:12px}.coffee-bottom .coffee-link{margin-left:4px}.coffee-message{margin:11px 0 0;color:#49704d;text-align:center;font-size:12px}.coffee-auth-status{margin:0 0 16px;padding:10px 12px;border-radius:7px;color:#8f342d;background:#fff0ed;font-size:12px;line-height:1.5}
				.coffee-home{width:min(1080px,100%);overflow:hidden;border-radius:22px;background:#fffdfa;box-shadow:0 24px 75px #432d1f24}
				.coffee-home-nav{min-height:82px;display:flex;align-items:center;justify-content:space-between;gap:24px;padding:18px 38px;border-bottom:1px solid #eee8e2}
				.coffee-language-picker{display:flex;align-items:center;gap:8px;color:#51453c;font-size:12px;font-weight:700;white-space:nowrap}.coffee-language-picker select{height:36px;padding:0 26px 0 10px;border:1px solid #e6dfd8;border-radius:7px;color:#30251f;background:#fffdfa;font-size:12px}.coffee-form>.coffee-language-picker{justify-content:flex-end;margin-bottom:16px}.coffee-home-nav>.coffee-language-picker{margin-left:auto}
				.coffee-home-brand{display:flex;align-items:center;gap:10px;color:#3a2a20;font-size:18px;font-weight:800;letter-spacing:.12em}.coffee-home-brand .coffee-mark{width:36px;height:36px;border-color:#d8c8b7}
				.coffee-home-links{display:flex;align-items:center;gap:26px}.coffee-home-links a{color:#64574e;text-decoration:none;font-size:13px;font-weight:600}.coffee-home-links a:hover{color:#805a3b}
				.coffee-signout{padding:10px 15px;border:1px solid #e6dfd8;border-radius:8px;color:#543a29;background:transparent;cursor:pointer;font-size:12px;font-weight:700}.coffee-signout:hover{background:#f8f4ef}
				.coffee-home-content{padding:28px 38px 42px}.coffee-home-hero{min-height:310px;display:flex;align-items:flex-end;padding:38px;border-radius:14px;color:#fffaf3;background:linear-gradient(90deg,#211710c9,#21171025),url('https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1400&q=85') center/cover}
				.coffee-home-hero h1{max-width:510px;margin:0 0 12px;color:#fffaf3;font:500 clamp(36px,5vw,52px)/1.08 'Playfair Display',Georgia,serif}.coffee-home-hero p{margin:0 0 22px;color:#fffaf3d9;font-size:14px;line-height:1.6}.coffee-home-hero a{display:inline-block;padding:12px 18px;border-radius:7px;color:#3a2a20;background:#fffaf3;text-decoration:none;font-size:12px;font-weight:700}
				.coffee-home-menu{padding-top:32px}.coffee-menu-heading{display:flex;align-items:center;justify-content:space-between;gap:16px}.coffee-home-menu h2{margin:0 0 6px;color:#3a2a20;font:600 28px 'Playfair Display',Georgia,serif}.coffee-home-menu>p{margin:0;color:#817770;font-size:13px}.coffee-menu-items{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:18px}.coffee-menu-item{padding:19px;border:1px solid #eee8e2;border-radius:10px;background:#fff}.coffee-product-image{display:block;width:100%;height:160px;margin-bottom:15px;border-radius:7px;background:#f4f0eb;object-fit:cover}.coffee-menu-item h3{margin:0 0 7px;color:#3a2a20;font-size:14px}.coffee-menu-item p{margin:0;color:#817770;font-size:12px;line-height:1.55}.coffee-menu-item span{display:block;margin-top:9px;color:#805a3b;font-size:12px;font-weight:700}.coffee-item-prices{margin-top:14px;padding-top:12px;border-top:1px solid #eee8e2;color:#817770;font-size:11px;line-height:1.8}.coffee-item-prices strong{color:#3a2a20}.coffee-item-prices .coffee-discount-price{color:#805a3b;font-weight:700}.coffee-item-edit{margin-top:12px;padding:7px 10px;border:1px solid #e6dfd8;border-radius:6px;color:#543a29;background:#fffdfa;cursor:pointer;font-size:11px;font-weight:700}.coffee-add-product{padding:10px 13px;border:0;border-radius:7px;color:white;background:#543a29;cursor:pointer;font-size:12px;font-weight:700}.coffee-add-product:hover{background:#694a33}
				.coffee-product-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;margin-top:18px;padding:18px;border:1px solid #e6dfd8;border-radius:10px;background:#faf7f3}.coffee-product-form label{display:grid;gap:6px;color:#51453c;font-size:11px;font-weight:700}.coffee-product-form input,.coffee-product-form textarea{width:100%;min-height:39px;padding:9px 10px;border:1px solid #e6dfd8;border-radius:6px;background:#fff;font-size:12px}.coffee-product-form textarea{min-height:64px;resize:vertical}.coffee-product-image-field{grid-column:1/-1}.coffee-product-description{grid-column:1/-1}.coffee-product-actions{display:flex;align-items:center;gap:9px;grid-column:1/-1}.coffee-product-save,.coffee-product-cancel{padding:9px 12px;border:0;border-radius:6px;cursor:pointer;font-size:11px;font-weight:700}.coffee-product-save{color:white;background:#543a29}.coffee-product-cancel{color:#543a29;background:#eee8e2}.coffee-product-error,.coffee-storage-error{margin:12px 0 0;color:#9e3b32;font-size:12px}.coffee-storage-error{padding:10px 12px;border-radius:7px;background:#fff0ed}
				.coffee-food-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-top:18px}.coffee-food-card{padding:14px;border:1px solid #eee8e2;border-radius:10px;background:#fff}.coffee-food-image{display:block;width:100%;height:145px;margin-bottom:14px;border-radius:7px;object-fit:cover}.coffee-food-card h3{margin:0 0 7px;color:#3a2a20;font-size:14px}.coffee-food-card p{margin:0;color:#817770;font-size:12px;line-height:1.55}.coffee-photo-credit{display:block;margin-top:8px;color:#817770;font-size:10px;line-height:1.4}.coffee-photo-credit a{color:inherit;text-decoration:underline;text-underline-offset:2px}.coffee-food-card span{display:block;margin-top:12px;color:#805a3b;font-size:12px;font-weight:700}
				.coffee-about{margin-top:32px;padding:32px;border-radius:14px;background:#f7f1e9}.coffee-about-copy{max-width:680px}.coffee-about-copy h2{margin:0 0 12px;color:#3a2a20;font:600 30px/1.2 'Playfair Display',Georgia,serif}.coffee-about-copy>p:last-child{margin:0;color:#736961;font-size:14px;line-height:1.75}.coffee-about-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:22px}.coffee-about-card{padding:18px;border:1px solid #eadfd1;border-radius:9px;background:#fffaf4}.coffee-about-card h3{margin:0 0 8px;color:#543a29;font-size:14px}.coffee-about-card p{margin:0;color:#817770;font-size:12px;line-height:1.6}
				@media(max-width:800px){.coffee-page{padding:20px}.coffee-card{grid-template-columns:1fr;max-width:520px}.coffee-visual{min-height:255px;padding:24px 30px}.coffee-story{margin:25px 0 4px}.coffee-story h1{font-size:40px}.coffee-story>p:last-child,.coffee-caption{display:none}.coffee-form-side{padding:36px 32px 40px}}
				@media(max-width:800px){.coffee-home-nav{padding:16px 22px}.coffee-home-links{gap:14px}.coffee-home-content{padding:22px}.coffee-home-hero{min-height:275px;padding:28px}.coffee-menu-items,.coffee-food-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.coffee-about-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
				@media(max-width:520px){.coffee-page{padding:0;background:#fffdfa}.coffee-card{min-height:100vh;border-radius:0;box-shadow:none}.coffee-visual{min-height:220px}.coffee-story h1{font-size:36px}.coffee-form-side{padding:30px 24px}.coffee-heading h2{font-size:31px}.coffee-home{min-height:100vh;border-radius:0;box-shadow:none}.coffee-home-nav{flex-wrap:wrap;gap:14px;padding:16px}.coffee-home-links{order:3;width:100%;justify-content:space-between}.coffee-home-content{padding:16px}.coffee-home-hero{min-height:260px;padding:22px}.coffee-home-hero h1{font-size:36px}.coffee-menu-heading{align-items:flex-start;flex-direction:column}.coffee-menu-items,.coffee-food-grid,.coffee-about-grid{grid-template-columns:1fr}.coffee-about{padding:22px}.coffee-product-form{grid-template-columns:1fr}.coffee-product-description,.coffee-product-actions{grid-column:auto}}
			`}</style>
			{signedIn ? (
				<section className="coffee-home" id="home" aria-label={t.homePage}>
					<nav className="coffee-home-nav" aria-label={t.mainNavigation}>
						<a className="coffee-home-brand" href="#home" aria-label={t.homePage}><span className="coffee-mark" aria-hidden="true">☕</span> SR COFFEE</a>
						<div className="coffee-home-links">
							<a href="#home">{t.home}</a>
							<a href="#home-menu">{t.menu}</a>
							<a href="#home-drinks">{t.drinks}</a>
							<a href="#home-about">{t.aboutUs}</a>
						</div>
						<LanguagePicker language={language} label={t.language} onChange={handleLanguageChange} />
						<button className="coffee-signout" type="button" onClick={handleSignOut}>{t.signOut}</button>
					</nav>
					<div className="coffee-home-content">
						{message && <p className="coffee-auth-status" role="status">{t[message]}</p>}
						<section className="coffee-home-hero">
							<div>
								<p className="coffee-kicker">{customerName ? `${t.welcome}, ${customerName}` : t.welcomeBack}</p>
								<h1>{t.heroTitle}</h1>
								<p>{t.heroDescription}</p>
								<a href="#home-menu">{t.exploreMenu}</a>
							</div>
						</section>
						<section className="coffee-home-menu" id="home-menu">
							<div className="coffee-menu-heading">
								<h2>{t.foodMenuTitle}</h2>
							</div>
							<p>{t.foodMenuDescription}</p>
							<div className="coffee-food-grid">
								{foodProducts.map((product) => {
									const content = getFoodProductContent(product, language);
									return <article className="coffee-food-card" key={product.id}>
										<img className="coffee-food-image" src={product.image} alt={content.name} loading="lazy" />
										<h3>{content.name}</h3>
										<p>{content.description}</p>
										{product.photoAuthor && <small className="coffee-photo-credit">
											Photo: <a href={product.photoSource} target="_blank" rel="noreferrer">{product.photoTitle}</a> by {product.photoAuthor} · <a href={product.photoLicenseUrl} target="_blank" rel="noreferrer">{product.photoLicense}</a>
										</small>}
										<span>{formatPrice(product.price, language)}</span>
									</article>;
								})}
							</div>
						</section>
						<section className="coffee-home-menu" id="home-drinks">
							<div className="coffee-menu-heading">
								<h2>{t.drinksTitle}</h2>
								<button className="coffee-add-product" type="button" onClick={startAddingProduct}>{t.addProduct}</button>
							</div>
							<p>{t.drinksDescription}</p>
							{storageError && <p className="coffee-storage-error" role="status">{t[storageError]}</p>}
							{languageError && <p className="coffee-storage-error" role="status">{t[languageError]}</p>}
							{productEditor && <form className="coffee-product-form" onSubmit={handleProductSubmit}>
								<label>{t.productName}<input name="productName" defaultValue={productEditor.name} required /></label>
								<label className="coffee-product-image-field">{t.productImage}<input name="productImage" type="url" defaultValue={productEditor.image || ''} placeholder={t.optionalImage} /></label>
								<label>{t.costPrice}<input name="productCost" type="number" min="0" step="0.01" defaultValue={productEditor.cost} required /></label>
								<label>{t.sellingPrice}<input name="productPrice" type="number" min="0.01" step="0.01" defaultValue={productEditor.price} required /></label>
								<label>{t.discount}<input name="productDiscount" type="number" min="0" step="0.01" defaultValue={productEditor.discount} required /></label>
								<label className="coffee-product-description">{t.description}<textarea name="productDescription" defaultValue={productEditor.description} /></label>
								{productError && <p className="coffee-product-error" role="alert">{t[productError]}</p>}
								<div className="coffee-product-actions">
									<button className="coffee-product-save" type="submit">{productEditor.id ? t.saveChanges : t.addProduct}</button>
									<button className="coffee-product-cancel" type="button" onClick={() => { setProductEditor(null); setProductError(''); }}>{t.cancel}</button>
								</div>
							</form>}
							<div className="coffee-menu-items">
								{products.map((product) => {
									const discountedPrice = product.price - product.discount;
									const content = getProductContent(product, language);
									return <article className="coffee-menu-item" key={product.id}>
										<img className="coffee-product-image" src={product.image || getProductImage(product.name)} alt={content.name} loading="lazy" />
										<h3>{content.name}</h3>
										<p>{content.description}</p>
										<div className="coffee-item-prices">
											<div>{t.sellingPriceLabel} <strong>{formatPrice(product.price, language)}</strong></div>
											<div>{t.costLabel} <strong>{formatPrice(product.cost, language)}</strong></div>
											<div>{t.discountLabel} <strong>{formatPrice(product.discount, language)}</strong></div>
											<div className="coffee-discount-price">{t.customerPrice} {formatPrice(discountedPrice, language)}</div>
											<div>{t.marginAfterDiscount} <strong>{formatPrice(discountedPrice - product.cost, language)}</strong></div>
										</div>
										<button className="coffee-item-edit" type="button" onClick={() => startEditingProduct(product)}>{t.editProduct}</button>
									</article>;
								})}
							</div>
						</section>
						<section className="coffee-about" id="home-about">
							<div className="coffee-about-copy">
								<p className="coffee-kicker">{t.aboutKicker}</p>
								<h2>{t.aboutTitle}</h2>
								<p>{t.aboutDescription}</p>
							</div>
							<div className="coffee-about-grid">
								<article className="coffee-about-card"><h3>{t.aboutCareTitle}</h3><p>{t.aboutCareDescription}</p></article>
								<article className="coffee-about-card"><h3>{t.aboutWelcomeTitle}</h3><p>{t.aboutWelcomeDescription}</p></article>
								<article className="coffee-about-card"><h3>{t.aboutCommunityTitle}</h3><p>{t.aboutCommunityDescription}</p></article>
							</div>
						</section>
					</div>
				</section>
			) : (
			<section className="coffee-card" aria-label={t.accountPage}>
				<aside className="coffee-visual">
					<div className="coffee-brand"><span className="coffee-mark" aria-hidden="true">☕</span> SR COFFEE</div>
					<div className="coffee-story"><p className="coffee-kicker">{t.ritual}</p><h1>{t.storyTitle}</h1><p>{t.storyDescription}</p></div>
					<div className="coffee-caption">{t.storyCaption}</div>
				</aside>
				<section className="coffee-form-side"><div className="coffee-form">
					<LanguagePicker language={language} label={t.language} onChange={handleLanguageChange} />
					{languageError && <p className="coffee-storage-error" role="status">{t[languageError]}</p>}
					<header className="coffee-heading"><p className="coffee-kicker">{t.welcomeKicker}</p><h2>{creating ? t.createHeading : t.signInHeading}</h2><p>{creating ? t.createDescription : t.signInDescription}</p></header>
					<div className="coffee-tabs" role="tablist" aria-label={t.accountOptions}><button type="button" role="tab" aria-selected={!creating} className={!creating ? 'active' : ''} onClick={() => changeMode(false)}>{t.signIn}</button><button type="button" role="tab" aria-selected={creating} className={creating ? 'active' : ''} onClick={() => changeMode(true)}>{t.createAccount}</button></div>
					<form onSubmit={handleSubmit}>
						{creating && <div className="coffee-field"><label htmlFor="coffee-name">{t.yourName}</label><input id="coffee-name" name="name" placeholder={t.namePlaceholder} autoComplete="name" required /></div>}
						<div className="coffee-field"><label htmlFor="coffee-email">{t.emailAddress}</label><input id="coffee-email" name="email" type="email" placeholder={t.emailPlaceholder} autoComplete="email" required /></div>
						<div className="coffee-field"><label htmlFor="coffee-password">{t.password}</label><div className="coffee-password"><input id="coffee-password" name="password" type={showPassword ? 'text' : 'password'} placeholder={creating ? t.createPasswordPlaceholder : t.signInPasswordPlaceholder} autoComplete={creating ? 'new-password' : 'current-password'} minLength={8} required /><button type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? t.hidePassword : t.showPassword}</button></div></div>
						{creating ? <div className="coffee-options"><label className="coffee-check"><input type="checkbox" required /> {t.acceptTerms}</label></div> : <div className="coffee-options"><label className="coffee-check"><input type="checkbox" /> {t.keepSignedIn}</label><button className="coffee-link" type="button" onClick={() => setMessage('passwordResetMessage')}>{t.forgotPassword}</button></div>}
						<button className="coffee-submit" type="submit">{creating ? t.createMyAccount : t.signInToAccount}</button>
						{message && <p className="coffee-message" role="status">{t[message]}{import.meta.env.DEV && authErrorCode && <small> ({authErrorCode})</small>}</p>}
					</form>
					<div className="coffee-divider">{t.continueWith}</div><button className="coffee-google" type="button" onClick={handleGoogleSignIn}><b>G</b>{t.continueGoogle}</button>
					<p className="coffee-bottom">{creating ? t.alreadyMember : t.newAroundHere}<button className="coffee-link" type="button" onClick={() => changeMode(!creating)}>{creating ? t.signIn : t.createAccount}</button></p>
				</div></section>
			</section>
			)}
		</main>
	);
}
