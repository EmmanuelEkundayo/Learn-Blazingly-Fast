const mongodb = {
  id: 'mongodb', title: 'MongoDB', color: 'green',
  category: 'Databases',
  description: 'mongosh queries, updates, aggregation, indexes and schema design',
  sections: [
    {
      title: 'Shell Basics',
      items: [
        { label: 'Connect and explore', language: 'bash', code: `mongosh "mongodb://localhost:27017/shop"\n\nshow dbs\nuse shop\nshow collections\ndb.users.countDocuments()\ndb.users.findOne()\ndb.users.stats()` },
        { label: 'Insert', language: 'javascript', code: `db.users.insertOne({ name: 'Ada', age: 36, tags: ['math'] })\ndb.users.insertMany([{ name: 'Bob' }, { name: 'Eve' }], { ordered: false })\n// _id is added for you: an ObjectId, which contains its creation time` },
      ]
    },
    {
      title: 'Querying',
      items: [
        { label: 'find', language: 'javascript', code: `db.users.find({ age: { $gte: 18, $lt: 65 } }, { name: 1, _id: 0 })   // filter, fields to return\ndb.users.find({ city: { $in: ['Lagos', 'Paris'] } })\ndb.users.find({ $or: [{ age: 36 }, { name: 'Bob' }] })\ndb.users.find({ email: { $exists: false } })\ndb.users.find({ name: /^ad/i })\ndb.users.find().sort({ age: -1 }).skip(20).limit(10)` },
        { label: 'Nested fields and arrays', language: 'javascript', code: `db.users.find({ 'address.city': 'Lagos' })\ndb.users.find({ tags: 'math' })                        // the array contains it\ndb.users.find({ tags: { $all: ['math', 'code'] } })\ndb.users.find({ tags: { $size: 2 } })\ndb.orders.find({ items: { $elemMatch: { sku: 'A1', qty: { $gt: 2 } } } })  // both on one item` },
      ]
    },
    {
      title: 'Updating & Deleting',
      items: [
        { label: 'Update operators', language: 'javascript', code: `db.users.updateOne({ _id: id }, { $set: { age: 37 }, $unset: { temp: '' } })\ndb.users.updateMany({}, { $inc: { logins: 1 }, $currentDate: { seen: true } })\ndb.users.updateOne({ email: 'a@b.c' }, { $set: { name: 'Ada' } }, { upsert: true })\ndb.users.findOneAndUpdate({ _id: id }, { $inc: { n: 1 } }, { returnDocument: 'after' })` },
        { label: 'Update arrays', language: 'javascript', code: `db.users.updateOne({ _id: id }, { $push: { tags: 'new' } })\ndb.users.updateOne({ _id: id }, { $addToSet: { tags: 'new' } })     // no duplicates\ndb.users.updateOne({ _id: id }, { $pull: { tags: 'old' } })\ndb.orders.updateOne({ _id: id, 'items.sku': 'A1' }, { $set: { 'items.$.qty': 5 } })\ndb.posts.updateOne({ _id: id }, { $push: { recent: { $each: [item], $slice: -10 } } })  // keep last 10` },
        { label: 'Delete', language: 'javascript', code: `db.users.deleteOne({ _id: id })\ndb.users.deleteMany({ banned: true })\ndb.temp.drop()                      // the whole collection and its indexes` },
      ]
    },
    {
      title: 'Aggregation',
      items: [
        { label: 'Pipeline', language: 'javascript', code: `db.orders.aggregate([\n  { $match: { status: 'paid' } },                // filter first: it can use an index\n  { $group: { _id: '$userId', total: { $sum: '$amount' }, orders: { $count: {} } } },\n  { $sort: { total: -1 } },\n  { $limit: 10 },\n  { $project: { _id: 0, user: '$_id', total: 1, orders: 1 } },\n])` },
        { label: 'Join and unwind', language: 'javascript', code: `db.orders.aggregate([\n  { $unwind: '$items' },                         // one document per array item\n  { $lookup: { from: 'products', localField: 'items.sku', foreignField: 'sku', as: 'product' } },\n  { $set: { product: { $first: '$product' } } },\n  { $group: { _id: '$product.category', sold: { $sum: '$items.qty' } } },\n])` },
        { label: 'Dates, conditions and facets', language: 'javascript', code: `db.orders.aggregate([\n  { $group: {\n    _id: { $dateTrunc: { date: '$createdAt', unit: 'month' } },\n    big: { $sum: { $cond: [{ $gte: ['$amount', 100] }, 1, 0] } },\n  } },\n])\ndb.products.aggregate([{ $facet: {              // several results in one query\n  page: [{ $skip: 0 }, { $limit: 20 }],\n  total: [{ $count: 'n' }],\n} }])` },
      ]
    },
    {
      title: 'Indexes & Performance',
      items: [
        { label: 'Create indexes', language: 'javascript', code: `db.users.createIndex({ email: 1 }, { unique: true })\ndb.orders.createIndex({ userId: 1, createdAt: -1 })          // compound\ndb.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })   // deletes itself\ndb.posts.createIndex({ title: 'text', body: 'text' })\ndb.users.createIndex({ phone: 1 }, { partialFilterExpression: { phone: { $exists: true } } })\ndb.users.getIndexes()` },
        { label: 'Index order: ESR', language: 'text', code: `Equality   fields matched exactly come first\nSort       then the sort field\nRange      then $gt, $lt, $in ranges\n\nfind({ userId, amount: { $gt: 10 } }).sort({ createdAt: -1 })\n  -> { userId: 1, createdAt: -1, amount: 1 }` },
        { label: 'explain', language: 'javascript', code: `db.orders.find({ userId: 7 }).explain('executionStats')\n// COLLSCAN                      read everything: add an index\n// IXSCAN + FETCH                good\n// docsExamined much > nReturned the index does not fit the query well` },
      ]
    },
    {
      title: 'Schema Design',
      items: [
        { label: 'Embed or reference?', language: 'text', code: `Embed        read together, belongs to one parent, small and limited\nReference    shared by many, grows without limit, read on its own\nHybrid       store the id plus the few fields you always show\n\nA document can be at most 16 MB. Never let an array grow forever.` },
        { label: 'Validation', language: 'javascript', code: `db.createCollection('users', {\n  validator: { $jsonSchema: {\n    bsonType: 'object',\n    required: ['email'],\n    properties: {\n      email: { bsonType: 'string', pattern: '@' },\n      age: { bsonType: 'int', minimum: 0 },\n    },\n  } },\n})` },
        { label: 'Transactions', language: 'javascript', code: `const session = client.startSession()\ntry {\n  await session.withTransaction(async () => {\n    await accounts.updateOne({ _id: 'a' }, { $inc: { balance: -10 } }, { session })\n    await accounts.updateOne({ _id: 'b' }, { $inc: { balance: 10 } }, { session })\n  })\n} finally {\n  await session.endSession()\n}`, note: 'Needs a replica set. Changing a single document is always atomic, so often you don\'t need one.' },
      ]
    },
    {
      title: 'In an App',
      items: [
        { label: 'Node.js driver', language: 'javascript', code: `import { MongoClient, ObjectId } from 'mongodb'\n\nconst client = new MongoClient(process.env.MONGO_URL)   // one per app, reused\nconst users = client.db('shop').collection('users')\n\nconst user = await users.findOne({ _id: new ObjectId(id) })   // a string id never matches\nconst all = await users.find({ age: { $gt: 18 } }).toArray()\nfor await (const u of users.find()) console.log(u.name)` },
        { label: 'Mongoose', language: 'javascript', code: `const userSchema = new Schema({\n  email: { type: String, required: true, unique: true, lowercase: true },\n  posts: [{ type: Schema.Types.ObjectId, ref: 'Post' }],\n}, { timestamps: true })\nconst User = model('User', userSchema)\n\nawait User.create({ email: 'ada@example.com' })\nawait User.findById(id).populate('posts').lean()       // lean: plain objects, faster\nawait User.findByIdAndUpdate(id, { email }, { new: true, runValidators: true })` },
        { label: 'Query injection and backups', language: 'bash', code: `# In JavaScript, { email: req.body.email } is unsafe if email can be { "$ne": null }\n# Check it is a string first: String(req.body.email)\n\nmongodump --uri "$MONGO_URL" --gzip --archive=backup.gz\nmongorestore --uri "$MONGO_URL" --gzip --archive=backup.gz` },
      ]
    },
  ]
}

export default mongodb
