exports.getProductsPage = (req, res) => {
  res.render('products', { imageUrl: null, error: null });
};

exports.uploadProductImage = async (req, res) => {
  if (!req.file) {
    return res.render('products', {
      imageUrl: null,
      error: 'Vui long chon mot file.'
    });
  }

  try {
    const imageUrl = req.file.location;
    res.render('products', { imageUrl, error: null });
  } catch (err) {
    console.error(err);
    res.render('products', {
      imageUrl: null,
      error: 'Upload len S3 that bai.'
    });
  }
};

