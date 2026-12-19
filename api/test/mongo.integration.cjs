const test = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const express = require('express')
const routes = require('../routes/cars')
const Car = require('../models/car.model')

test('car API creates, reads, updates and deletes a car', { skip: !process.env.MONGO_TEST_URI }, async () => {
  const dbName = `codex_cars_test_${process.pid}`
  await mongoose.connect(process.env.MONGO_TEST_URI, { dbName })
  const app = express()
  app.use(routes)
  app.use((err, req, res, next) => res.status(500).json({ error: err.message }))
  const server = app.listen(0, '127.0.0.1')
  await new Promise(resolve => server.once('listening', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    let response = await fetch(`${base}/api/insert/?make=Fender&model=Test&year=2020&VIN=TEST123&color=red`, { method: 'POST' })
    assert.equal(response.status, 200)
    response = await fetch(`${base}/api/cars`)
    const [car] = await response.json()
    assert.equal(car.VIN, 'TEST123')
    response = await fetch(`${base}/api/update/${car._id}?make=Fender&model=Updated&year=2021&VIN=TEST123&color=blue`, { method: 'PUT' })
    assert.equal(response.status, 200)
    response = await fetch(`${base}/api/car/${car._id}`)
    assert.equal((await response.json()).model, 'Updated')
    response = await fetch(`${base}/api/delete/${car._id}`, { method: 'DELETE' })
    assert.equal(response.status, 200)
    assert.equal(await Car.countDocuments(), 0)
  } finally {
    await new Promise(resolve => server.close(resolve))
    await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
  }
})
