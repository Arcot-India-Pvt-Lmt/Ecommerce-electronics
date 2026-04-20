import {
  AUTH_CHANGED_EVENT,
  CART_CHANGED_EVENT,
  ENQUIRY_CHANGED_EVENT,
  ENQUIRY_HISTORY_CHANGED_EVENT,
  WISHLIST_CHANGED_EVENT,
  ORDER_HISTORY_CHANGED_EVENT,
  addCartItem as addCartItemData,
  addEnquiryItem as addEnquiryItemData,
  addWishlistItem as addWishlistItemData,
  buildBrandNavigation as buildBrandNavigationData,
  buildBrandProductNavigation as buildBrandProductNavigationData,
  buildProductTypeNavigation as buildProductTypeNavigationData,
  clearCartItems as clearCartItemsData,
  clearEnquiryItems as clearEnquiryItemsData,
  clearWishlistItems as clearWishlistItemsData,
  createEnquiryHistoryRecord as createEnquiryHistoryRecordData,
  defaultHomeAudienceCategory as defaultHomeAudienceCategoryData,
  defaultTrustedBrand as defaultTrustedBrandData,
  findBrandByName as findBrandByNameData,
  findIndustrialDealsBannerConfig,
  findProductByTitle as findProductByTitleData,
  getAccountEntryRoute as getAccountEntryRouteData,
  getAccountRedirectState as getAccountRedirectStateData,
  getAuthState as getAuthStateData,
  getCartItems as getCartItemsData,
  getCategoryLandingData as getCategoryLandingDataData,
  getCategoryNavigationData as getCategoryNavigationDataData,
  getCurrentUser as getCurrentUserData,
  getCurrentUserStorageIdentifier as getCurrentUserStorageIdentifierData,
  getEnquiryItems as getEnquiryItemsData,
  getEnquiryHistory as getEnquiryHistoryData,
  getFilteredMorePageCategories as getFilteredMorePageCategoriesData,
  getHeroCarouselSlides as getHeroCarouselSlidesData,
  getHeroSlidesForCategory as getHeroSlidesForCategoryData,
  getOrderHistory as getOrderHistoryData,
  getRegisteredUser as getRegisteredUserData,
  getStoredAddresses as getStoredAddressesData,
  getStoredB2BRequests as getStoredB2BRequestsData,
  getStoredPaymentCards as getStoredPaymentCardsData,
  getStoredPaymentPreferences as getStoredPaymentPreferencesData,
  getUserScopedStorageKey as getUserScopedStorageKeyData,
  getWishlistItems as getWishlistItemsData,
  getVisibleNavbarCategoryCount as getVisibleNavbarCategoryCountData,
  hasRegisteredUser as hasRegisteredUserData,
  isUserLoggedIn as isUserLoggedInData,
  registerUser as registerUserData,
  removeCartItem as removeCartItemData,
  removeEnquiryItem as removeEnquiryItemData,
  removeWishlistItem as removeWishlistItemData,
  resolveCard as resolveCardData,
  saveStoredAddresses as saveStoredAddressesData,
  saveStoredB2BRequests as saveStoredB2BRequestsData,
  saveStoredPaymentCards as saveStoredPaymentCardsData,
  saveStoredPaymentPreferences as saveStoredPaymentPreferencesData,
  signInUser as signInUserData,
  signOutUser as signOutUserData,
  slugify as slugifyData,
  splitCategoryNavigationByWidth as splitCategoryNavigationByWidthData,
  updateRegisteredUserPassword as updateRegisteredUserPasswordData,
  updateRegisteredUserProfile as updateRegisteredUserProfileData,
  updateCartItemQuantity as updateCartItemQuantityData,
  updateEnquiryItemQuantity as updateEnquiryItemQuantityData,
} from "./storeData";
import {
  defaultTrustedBrand as defaultTrustedBrandCatalog,
  findCategoryNameBySlug as findCategoryNameBySlugCatalog,
  findProductFamilyByRoute as findProductFamilyByRouteCatalog,
  findRelatedProductByRoute as findRelatedProductByRouteCatalog,
  getBrandLandingData as getBrandLandingDataCatalog,
  getProductsForType as getProductsForTypeCatalog,
} from "./catalog/catalogIndex";

export {
  AUTH_CHANGED_EVENT,
  CART_CHANGED_EVENT,
  ENQUIRY_CHANGED_EVENT,
  ENQUIRY_HISTORY_CHANGED_EVENT,
  ORDER_HISTORY_CHANGED_EVENT,
  WISHLIST_CHANGED_EVENT,
};
export const authEvents = {
  AUTH_CHANGED_EVENT,
};

export const collectionEvents = {
  CART_CHANGED_EVENT,
  ENQUIRY_CHANGED_EVENT,
  ENQUIRY_HISTORY_CHANGED_EVENT,
  ORDER_HISTORY_CHANGED_EVENT,
  WISHLIST_CHANGED_EVENT,
};

export function slugify(value = "") {
  return slugifyData(value);
}

export function getHeroSlidesForCategory(selectedCategory) {
  return getHeroSlidesForCategoryData(selectedCategory);
}

export function getDefaultHomeAudienceCategory() {
  return defaultHomeAudienceCategoryData;
}

export function getDefaultTrustedBrand() {
  return defaultTrustedBrandCatalog || defaultTrustedBrandData;
}

export function getHeroCarouselSlides(selectedCategory) {
  return getHeroCarouselSlidesData(selectedCategory);
}

export function findProductByTitle(categoryName, searchTitle) {
  return findProductByTitleData(categoryName, searchTitle);
}

export function findBrandByName(product, searchBrandName) {
  return findBrandByNameData(product, searchBrandName);
}

export function findCategoryNameBySlug(categorySlug = "") {
  return findCategoryNameBySlugCatalog(categorySlug);
}

export function findListingProductByRoute(categorySlug = "", productSlug = "") {
  return findProductFamilyByRouteCatalog(categorySlug, productSlug);
}

export function findRelatedProductByRoute(categorySlug = "", relatedSlug = "") {
  return findRelatedProductByRouteCatalog(categorySlug, relatedSlug);
}

export function resolveCard(card) {
  return resolveCardData(card);
}

export function getProductsForType(productType = "") {
  return getProductsForTypeCatalog(productType);
}

export function getRegisteredUser() {
  return getRegisteredUserData();
}

export function getCurrentUser() {
  return getCurrentUserData();
}

export function getCurrentUserStorageIdentifier(user) {
  return getCurrentUserStorageIdentifierData(user);
}

export function getUserScopedStorageKey(baseKey, user) {
  return getUserScopedStorageKeyData(baseKey, user);
}

export function hasRegisteredUser() {
  return hasRegisteredUserData();
}

export function isUserLoggedIn() {
  return isUserLoggedInData();
}

export function getAuthState() {
  return getAuthStateData();
}

export function registerUser(user) {
  return registerUserData(user);
}

export function signInUser(credentials) {
  return signInUserData(credentials);
}

export function signOutUser() {
  return signOutUserData();
}

export function updateRegisteredUserPassword(currentPassword, nextPassword) {
  return updateRegisteredUserPasswordData(currentPassword, nextPassword);
}

export function updateRegisteredUserProfile(profile) {
  return updateRegisteredUserProfileData(profile);
}

export function getAccountEntryRoute() {
  return getAccountEntryRouteData();
}

export function getAccountRedirectState(redirectTo = "/") {
  return getAccountRedirectStateData(redirectTo);
}

export function getCartItems() {
  return getCartItemsData();
}

export function getEnquiryItems() {
  return getEnquiryItemsData();
}

export function getEnquiryHistory() {
  return getEnquiryHistoryData();
}

export function getOrderHistory() {
  return getOrderHistoryData();
}

export function getWishlistItems() {
  return getWishlistItemsData();
}

export function getStoredPaymentCards() {
  return getStoredPaymentCardsData();
}

export function saveStoredPaymentCards(cards) {
  return saveStoredPaymentCardsData(cards);
}

export function getStoredPaymentPreferences() {
  return getStoredPaymentPreferencesData();
}

export function saveStoredPaymentPreferences(preferences) {
  return saveStoredPaymentPreferencesData(preferences);
}

export function getStoredAddresses() {
  return getStoredAddressesData();
}

export function saveStoredAddresses(addresses) {
  return saveStoredAddressesData(addresses);
}

export function getStoredB2BRequests() {
  return getStoredB2BRequestsData();
}

export function saveStoredB2BRequests(requests) {
  return saveStoredB2BRequestsData(requests);
}

export function addCartItem(payload) {
  return addCartItemData(payload);
}

export function updateCartItemQuantity(id, qty) {
  return updateCartItemQuantityData(id, qty);
}

export function removeCartItem(id) {
  return removeCartItemData(id);
}

export function clearCartItems() {
  return clearCartItemsData();
}

export function addEnquiryItem(payload) {
  return addEnquiryItemData(payload);
}

export function removeEnquiryItem(id) {
  return removeEnquiryItemData(id);
}

export function updateEnquiryItemQuantity(id, qty) {
  return updateEnquiryItemQuantityData(id, qty);
}

export function clearEnquiryItems() {
  return clearEnquiryItemsData();
}

export function createEnquiryHistoryRecord(payload) {
  return createEnquiryHistoryRecordData(payload);
}

export function addWishlistItem(payload) {
  return addWishlistItemData(payload);
}

export function removeWishlistItem(id) {
  return removeWishlistItemData(id);
}

export function clearWishlistItems() {
  return clearWishlistItemsData();
}

export function buildProductTypeNavigation(productType, selectedCategory = "") {
  return buildProductTypeNavigationData(productType, selectedCategory);
}

export function buildBrandNavigation(brandName = "") {
  return buildBrandNavigationData(brandName);
}

export function getVisibleNavbarCategoryCount(width = 0) {
  return getVisibleNavbarCategoryCountData(width);
}

export function getCategoryNavigationData() {
  return getCategoryNavigationDataData();
}

export function splitCategoryNavigationByWidth(categories, width = 0) {
  return splitCategoryNavigationByWidthData(categories, width);
}

export function getCategoryLandingData() {
  return getCategoryLandingDataData();
}

export function getFilteredMorePageCategories(bannerFilter = "") {
  return getFilteredMorePageCategoriesData(bannerFilter);
}

export function getBrandLandingData() {
  return getBrandLandingDataCatalog();
}

export function buildBrandProductNavigation(item) {
  return buildBrandProductNavigationData(item);
}

export function getIndustrialDealsBannerConfig(filterKey = "") {
  return findIndustrialDealsBannerConfig(filterKey);
}



