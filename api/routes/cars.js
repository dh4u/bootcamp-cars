const express = require('express')
const router = express.Router()
const Car = require('../models/car.model')
const mongoose = require('mongoose')

const handle = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(err => {
    if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
        return res.status(400).json({ error: err.message })
    }
    return next(err)
})
router.get(['/api', '/api/cars'], handle(async (req, res) => res.json(await Car.find({}))))
router.get('/api/car/:id', handle(async (req, res) => {
    if (req.params.id === '0') return res.json({ year: new Date().getFullYear(), VIN: '', color: '', _id: '0', make: '', model: '' })
    return res.json(await Car.findById(req.params.id))
}))
router.delete('/api/delete/:id', handle(async (req, res) => {
    await Car.findByIdAndDelete(req.params.id)
    return res.json('Successfully removed')
}))
router.post('/api/insert/', handle(async (req, res) => {
    await new Car({ make: req.query.make, model: req.query.model, year: req.query.year,
        VIN: req.query.VIN, color: req.query.color }).save()
    return res.json('Insert complete')
}))
router.get('/api/older/:year', handle(async (req, res) =>
    res.json(await Car.find({ year: { $lte: req.params.year } }))))
router.put('/api/update/:id', handle(async (req, res) => {
    const car = await Car.findById(req.params.id)
    if (!car) return res.status(404).send('data could not be found')
    for (const key of ['make', 'model', 'year', 'VIN', 'color']) car[key] = req.query[key]
    await car.save()
    return res.json('Update complete')
}))
router.get('/api/years', handle(async (req, res) => res.send(await Car.distinct('year'))))
module.exports = router
