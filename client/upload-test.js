// Simple image upload test
const handleImageUpload = async (e) => {
  const files = Array.from(e.target.files);
  if (files.length === 0) return;
  
  try {
    console.log('Starting upload for', files.length, 'files');
    
    // Create fresh FormData
    const formData = new FormData();
    
    // Append each file with correct field name
    files.forEach((file) => {
      console.log('Appending file:', file.name);
      formData.append('images', file);
    });
    
    // Log FormData contents
    console.log('FormData entries:');
    for (let pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }
    
    // Make request with explicit axios instance to avoid any global config issues
    const uploadApi = axios.create({
      baseURL: 'http://localhost:5000/api',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    
    const response = await uploadApi.post('/pgs/upload-images', formData);
    
    console.log('Upload successful:', response.data);
    
    // Update form with uploaded URLs
    setPgForm(prev => ({
      ...prev,
      uploadedImageUrls: [...prev.uploadedImageUrls, ...response.data.imageUrls]
    }));
    
  } catch (error) {
    console.error('Upload failed:', error);
    alert('Image upload failed. Please try again.');
  }
};
