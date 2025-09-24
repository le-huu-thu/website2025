import React, { useEffect, useState, useRef } from 'react';
import './Homepage.css';
import Navbar from '../../components/navbar/Navbar.jsx';
import SoundCloudDownloader from '../../components/soundcloud_download/SoundCloudDownload';
import ImageConverter from '../../components/image_converter/ImageConverter';

const Homepage = () => {

  return (
    <div className='homepage'>
      <Navbar />

      <div className='content'>
        <ImageConverter />
      </div>

    </div>
  );
};

export default Homepage;