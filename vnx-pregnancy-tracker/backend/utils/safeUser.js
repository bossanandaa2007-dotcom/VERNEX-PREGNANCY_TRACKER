const stripUnsafeFields = (doc) => {
  if (!doc) return doc;
  const obj = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  delete obj.password;
  delete obj.__v;
  return obj;
};

module.exports = {
  stripUnsafeFields,
};
