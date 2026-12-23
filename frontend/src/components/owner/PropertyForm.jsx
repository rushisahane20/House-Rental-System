import { useState } from 'react';
import {
  UploadCloud,
  X,
  AlertCircle,
  Loader2,
  Save,
  PlusCircle,
} from 'lucide-react';
import { resolveMediaUrl } from '../../services/tenantService';
import './PropertyForm.css';

const PROPERTY_TYPES = [
  'Apartment',
  'Independent House',
  'Villa',
  'Studio Apartment',
];

const FURNISHING_OPTIONS = [
  'Fully Furnished',
  'Semi Furnished',
  'Unfurnished',
];

const AMENITY_LIST = [
  'Parking',
  'Wi-Fi',
  'Air Conditioning',
  'Security',
  'Swimming Pool',
  'Gym',
  'Balcony',
  'Lift',
  'Power Backup',
  'Garden',
];

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 10;

const toInputDate = (value) => {
  if (!value) return new Date().toISOString().split('T')[0];
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? new Date().toISOString().split('T')[0]
    : d.toISOString().split('T')[0];
};

function PropertyForm({ initialData = null, onSubmit, submitLabel }) {
  const isEdit = Boolean(initialData);

  const [form, setForm] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    propertyType: initialData?.propertyType || initialData?.type || 'Apartment',
    rent: initialData?.rent ?? initialData?.price ?? '',
    securityDeposit: initialData?.securityDeposit ?? '',
    availableFrom: toInputDate(initialData?.availableFrom),
    country: initialData?.country || 'India',
    state: initialData?.state || '',
    city: initialData?.city || '',
    locality: initialData?.locality || '',
    address: initialData?.address || '',
    pinCode: initialData?.pinCode || '',
    bedrooms: initialData?.bedrooms ?? 2,
    bathrooms: initialData?.bathrooms ?? 2,
    balconies: initialData?.balconies ?? 1,
    area: initialData?.area ?? '',
    floorNumber: initialData?.floorNumber ?? 1,
    totalFloors: initialData?.totalFloors ?? 4,
    furnishing: initialData?.furnishing || 'Semi Furnished',
    availabilityStatus: initialData?.availabilityStatus || 'Available',
    amenities: initialData?.amenities || [],
  });

  const [existingImages, setExistingImages] = useState(
    initialData?.images?.length ? initialData.images : []
  );
  const [newFiles, setNewFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
    if (serverError) setServerError('');
  };

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleFilesSelected = (event) => {
    const selected = Array.from(event.target.files || []);
    if (!selected.length) return;

    const totalExisting = existingImages.length + newFiles.length;
    const nextFiles = [];
    let fileError = '';

    for (const file of selected) {
      if (totalExisting + nextFiles.length >= MAX_IMAGES) {
        fileError = `Maximum ${MAX_IMAGES} images allowed per property.`;
        break;
      }
      if (!ALLOWED_TYPES.has(file.type)) {
        fileError = 'Only JPG, JPEG, PNG, and WebP images are supported.';
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        fileError = `${file.name} exceeds the 5 MB limit.`;
        continue;
      }
      nextFiles.push({
        file,
        preview: URL.createObjectURL(file),
      });
    }

    if (fileError) {
      setErrors((prev) => ({ ...prev, images: fileError }));
    } else {
      setErrors((prev) => ({ ...prev, images: '' }));
    }

    if (nextFiles.length > 0) {
      setNewFiles((prev) => [...prev, ...nextFiles]);
    }
    event.target.value = '';
  };

  const removeNewFile = (index) => {
    setNewFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Property title is required.';
    if (!form.description.trim()) next.description = 'Description is required.';
    if (!form.rent || Number(form.rent) <= 0)
      next.rent = 'Enter a valid monthly rent in ₹.';
    if (!form.city.trim()) next.city = 'City is required.';
    if (!form.address.trim()) next.address = 'Complete address is required.';
    if (!form.area || Number(form.area) < 100)
      next.area = 'Property area must be at least 100 sq. ft.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');
    setUploadProgress(0);

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (key === 'amenities') {
          formData.append('amenities', JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      });

      if (isEdit) {
        formData.append('existingImages', JSON.stringify(existingImages));
      }

      newFiles.forEach(({ file }) => {
        formData.append('images', file);
      });

      await onSubmit(formData, (progressEvent) => {
        if (progressEvent.total) {
          const pct = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(pct);
        }
      });
    } catch (error) {
      setServerError(error.message || 'Failed to save property.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="prop-form" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="dash-error-banner" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      {/* 1. Property Information */}
      <section className="dash-card prop-form__section">
        <h3>Property Information</h3>
        <div className="prop-form__grid">
          <div className="prop-form__field prop-form__field--full">
            <label htmlFor="pf-title">Property Title *</label>
            <input
              id="pf-title"
              type="text"
              placeholder="e.g. Sunlit 2 BHK Apartment in Indiranagar"
              value={form.title}
              onChange={(e) => handleField('title', e.target.value)}
            />
            {errors.title && <span className="auth-error-text">{errors.title}</span>}
          </div>

          <div className="prop-form__field prop-form__field--full">
            <label htmlFor="pf-desc">Property Description *</label>
            <textarea
              id="pf-desc"
              rows={4}
              placeholder="Describe the layout, natural lighting, nearby landmarks, and rules..."
              value={form.description}
              onChange={(e) => handleField('description', e.target.value)}
            />
            {errors.description && (
              <span className="auth-error-text">{errors.description}</span>
            )}
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-type">Property Type *</label>
            <select
              id="pf-type"
              value={form.propertyType}
              onChange={(e) => handleField('propertyType', e.target.value)}
            >
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-rent">Monthly Rent (₹) *</label>
            <input
              id="pf-rent"
              type="number"
              min="1000"
              placeholder="25000"
              value={form.rent}
              onChange={(e) => handleField('rent', e.target.value)}
            />
            {errors.rent && <span className="auth-error-text">{errors.rent}</span>}
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-deposit">Security Deposit (₹)</label>
            <input
              id="pf-deposit"
              type="number"
              min="0"
              placeholder="50000"
              value={form.securityDeposit}
              onChange={(e) => handleField('securityDeposit', e.target.value)}
            />
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-avail-date">Available From Date</label>
            <input
              id="pf-avail-date"
              type="date"
              value={form.availableFrom}
              onChange={(e) => handleField('availableFrom', e.target.value)}
            />
          </div>

          {isEdit && (
            <div className="prop-form__field">
              <label htmlFor="pf-status">Availability Status</label>
              <select
                id="pf-status"
                value={form.availabilityStatus}
                onChange={(e) =>
                  handleField('availabilityStatus', e.target.value)
                }
              >
                <option value="Available">Available</option>
                <option value="Rented">Rented</option>
              </select>
            </div>
          )}
        </div>
      </section>

      {/* 2. Location Information */}
      <section className="dash-card prop-form__section">
        <h3>Location Information</h3>
        <div className="prop-form__grid">
          <div className="prop-form__field">
            <label htmlFor="pf-country">Country</label>
            <input
              id="pf-country"
              type="text"
              value={form.country}
              onChange={(e) => handleField('country', e.target.value)}
            />
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-state">State</label>
            <input
              id="pf-state"
              type="text"
              placeholder="e.g. Karnataka"
              value={form.state}
              onChange={(e) => handleField('state', e.target.value)}
            />
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-city">City *</label>
            <input
              id="pf-city"
              type="text"
              placeholder="e.g. Bengaluru"
              value={form.city}
              onChange={(e) => handleField('city', e.target.value)}
            />
            {errors.city && <span className="auth-error-text">{errors.city}</span>}
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-locality">Area / Locality</label>
            <input
              id="pf-locality"
              type="text"
              placeholder="e.g. Indiranagar"
              value={form.locality}
              onChange={(e) => handleField('locality', e.target.value)}
            />
          </div>

          <div className="prop-form__field prop-form__field--full">
            <label htmlFor="pf-address">Complete Address *</label>
            <input
              id="pf-address"
              type="text"
              placeholder="Building / House No., Street, Landmark"
              value={form.address}
              onChange={(e) => handleField('address', e.target.value)}
            />
            {errors.address && (
              <span className="auth-error-text">{errors.address}</span>
            )}
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-pin">PIN Code</label>
            <input
              id="pf-pin"
              type="text"
              placeholder="560038"
              value={form.pinCode}
              onChange={(e) => handleField('pinCode', e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* 3. Property Details */}
      <section className="dash-card prop-form__section">
        <h3>Property Details</h3>
        <div className="prop-form__grid prop-form__grid--three">
          <div className="prop-form__field">
            <label htmlFor="pf-beds">Bedrooms *</label>
            <input
              id="pf-beds"
              type="number"
              min="1"
              max="20"
              value={form.bedrooms}
              onChange={(e) => handleField('bedrooms', e.target.value)}
            />
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-baths">Bathrooms *</label>
            <input
              id="pf-baths"
              type="number"
              min="1"
              max="20"
              value={form.bathrooms}
              onChange={(e) => handleField('bathrooms', e.target.value)}
            />
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-balconies">Balconies</label>
            <input
              id="pf-balconies"
              type="number"
              min="0"
              max="10"
              value={form.balconies}
              onChange={(e) => handleField('balconies', e.target.value)}
            />
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-area">Property Area (sq. ft.) *</label>
            <input
              id="pf-area"
              type="number"
              min="100"
              placeholder="1250"
              value={form.area}
              onChange={(e) => handleField('area', e.target.value)}
            />
            {errors.area && <span className="auth-error-text">{errors.area}</span>}
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-floor">Floor Number</label>
            <input
              id="pf-floor"
              type="number"
              min="0"
              value={form.floorNumber}
              onChange={(e) => handleField('floorNumber', e.target.value)}
            />
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-total-floors">Total Floors</label>
            <input
              id="pf-total-floors"
              type="number"
              min="1"
              value={form.totalFloors}
              onChange={(e) => handleField('totalFloors', e.target.value)}
            />
          </div>

          <div className="prop-form__field">
            <label htmlFor="pf-furnishing">Furnishing Status</label>
            <select
              id="pf-furnishing"
              value={form.furnishing}
              onChange={(e) => handleField('furnishing', e.target.value)}
            >
              {FURNISHING_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 4. Amenities */}
      <section className="dash-card prop-form__section">
        <h3>Amenities</h3>
        <div className="prop-form__amenities">
          {AMENITY_LIST.map((amenity) => {
            const active = form.amenities.includes(amenity);
            return (
              <label
                key={amenity}
                className={`prop-form__amenity ${
                  active ? 'prop-form__amenity--active' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => toggleAmenity(amenity)}
                />
                <span>{amenity}</span>
              </label>
            );
          })}
        </div>
      </section>

      {/* 5. Property Images */}
      <section className="dash-card prop-form__section">
        <div className="prop-form__img-head">
          <h3>Property Images</h3>
          <span>
            {existingImages.length + newFiles.length} / {MAX_IMAGES} images
          </span>
        </div>

        <label htmlFor="pf-images" className="prop-form__dropzone">
          <UploadCloud size={28} aria-hidden="true" />
          <strong>Click to upload property photos</strong>
          <span>JPG, JPEG, PNG, or WebP &middot; Max 5 MB each &middot; Up to 10 images</span>
        </label>
        <input
          id="pf-images"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFilesSelected}
          className="sr-only-input"
        />

        {errors.images && (
          <span className="auth-error-text">{errors.images}</span>
        )}

        {(existingImages.length > 0 || newFiles.length > 0) && (
          <div className="prop-form__previews">
            {existingImages.map((src, idx) => (
              <div key={`ex-${idx}`} className="prop-form__preview">
                <img src={resolveMediaUrl(src)} alt={`Saved ${idx + 1}`} />
                <button
                  type="button"
                  onClick={() => removeExistingImage(idx)}
                  aria-label="Remove saved image"
                >
                  <X size={14} />
                </button>
              </div>
            ))}

            {newFiles.map((item, idx) => (
              <div key={`new-${idx}`} className="prop-form__preview">
                <img src={item.preview} alt={`Upload preview ${idx + 1}`} />
                <button
                  type="button"
                  onClick={() => removeNewFile(idx)}
                  aria-label="Remove selected image"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {submitting && uploadProgress > 0 && (
        <div className="prop-form__progress" role="progressbar" aria-valuenow={uploadProgress}>
          <div
            className="prop-form__progress-bar"
            style={{ width: `${uploadProgress}%` }}
          />
          <span>Uploading... {uploadProgress}%</span>
        </div>
      )}

      <div className="prop-form__submit-row">
        <button
          type="submit"
          className="btn btn--accent prop-form__submit-btn"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 size={18} className="auth-spinner" aria-hidden="true" />
              Saving Property...
            </>
          ) : isEdit ? (
            <>
              <Save size={18} aria-hidden="true" />
              {submitLabel || 'Save Changes'}
            </>
          ) : (
            <>
              <PlusCircle size={18} aria-hidden="true" />
              {submitLabel || 'Publish Property Listing'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export default PropertyForm;
