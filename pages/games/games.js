Page({
  data: {
    balance: 500,
    gamesPlayed: 12,
    totalWon: 2500,
    streak: 3,
    activeTab: 'games'
  },
  onLoad(query) {
    console.info(`Page onLoad with query: ${JSON.stringify(query)}`);

    my.call('getUserPersonalInformationAuthCode', {
	    usage: 'Se mostrará en el pop-up de autorización del usuario',
	    scopes: [
        'USER_NAME',
        'USER_FIRST_SURNAME',
        'USER_SECOND_SURNAME',
        'USER_GENDER',
        'USER_BIRTHDAY',
        'USER_STATE_OF_BIRTH',
        'USER_NATIONALITY',
      ],
	    success: res => {
		    my.alert({
          title: 'Auth Code',
          content: JSON.stringify(res)
        });

        // my.request({
        //   url: 'https://warrior-blowing-villa-wood.trycloudflare.com/api/auth/authenticate',
        //   method: 'POST',
        //   data: {
        //     authCode: res.result
        //   },
        //   headers: {
        //     'X-App-Id': '3500020265483440'
        //   },
        //   dataType: 'json',
        //   success: (res) => {
        //     my.alert({
        //       title: 'Exito',
        //       content: JSON.stringify(res.data)
        //     });
        //   },
        //   fail: (err) => {
        //     my.alert({
        //       title: 'Error',
        //       content: JSON.stringify(res)
        //     });
        //   }
        // });
	    },
	    fail: res => {
		    my.alert({
          title: 'Error',
          content: JSON.stringify(res)
        });
	    }
	  });
  },
  goToGame(e) {
    const game = e.currentTarget.dataset.game;
    my.navigateTo({ url: `/pages/${game}/${game}` });
  },
  navigateTo(e) {
    const page = e.currentTarget.dataset.page;
    if (page === this.data.activeTab) return;
    my.redirectTo({ url: `/pages/${page}/${page}` });
  }
});