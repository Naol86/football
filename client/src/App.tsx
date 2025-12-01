import './App.css'
import { Route, Routes } from 'react-router'
import Detail from './pages/Detail'
import Home from './pages/Home'

function App() {

  return (
    <>
      <Routes>
        <Route index element={<Home />} />
        <Route path="detail/:id" element={<Detail />} />
      </Routes>

    </>
  )
}

export default App
