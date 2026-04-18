export default defineEventHandler(async (event) => {
  const services = [
    {
      name: 'ipinfo',
      url: 'https://ipinfo.io/json',
      parse: (data: any) => ({
        ip: data.ip,
        city: data.city,
        country: data.country,
        loc: data.loc,
        isp: data.org
      })
    },
    {
      name: 'ipapi',
      url: 'https://ipapi.co/json/',
      parse: (data: any) => ({
        ip: data.ip,
        city: data.city,
        country: data.country_name,
        timezone: data.timezone,
        isp: data.org
      })
    },
    /* {
      name: 'ipify',
      url: 'https://api.ipify.org?format=json',
      parse: (data: any) => ({ ip: data.ip })
    } */
  ];

  let xdata = [];

  // İlk başarılı servisi bul
  for (const service of services) {
    try {
      const response = await $fetch(service.url);
      const ipData = service.parse(response);

      const x = {
        service: service.name,
        ...ipData,
        timestamp: new Date().toISOString()
      };
      xdata.push(x)
    } catch (error) {
      console.log(`${service.name} failed, trying next...`);
      continue;
    }
  }

  console.log(xdata);
  return xdata

});